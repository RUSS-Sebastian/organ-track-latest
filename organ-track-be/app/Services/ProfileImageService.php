<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;

/**
 * Optimizes uploaded profile photos into small thumbnail data URIs stored
 * directly on the user record so avatars survive ephemeral container disks.
 */
class ProfileImageService
{
    public const MAX_DIMENSION = 256;

    public const JPEG_QUALITY = 85;

    public const MAX_RAW_FALLBACK_BYTES = 350_000;

    private const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/gif'];

    public function storeAvatar(User $user, UploadedFile $file): void
    {
        $realPath = $file->getRealPath();
        if (! is_string($realPath) || $realPath === '') {
            throw new RuntimeException('Uploaded image path is unreadable.');
        }

        $rawBytes = file_get_contents($realPath);
        if (! is_string($rawBytes) || $rawBytes === '') {
            throw new RuntimeException('Uploaded image file is empty.');
        }

        $mime = $this->normalizeMime($file->getMimeType() ?? $file->getClientMimeType());
        $dataUri = $this->encodeDataUri($rawBytes, $realPath, $mime);

        $legacyPath = $user->image;
        $user->avatar_data = $dataUri;
        $user->image = null;
        $user->save();

        if ($legacyPath && Storage::disk('public')->exists($legacyPath)) {
            Storage::disk('public')->delete($legacyPath);
        }
    }

    private function normalizeMime(?string $mime): string
    {
        $clean = strtolower(trim((string) $mime));
        if ($clean === 'image/jpg') {
            return 'image/jpeg';
        }

        return in_array($clean, self::ALLOWED_MIMES, true) ? $clean : 'image/jpeg';
    }

    private function encodeDataUri(string $rawBytes, string $realPath, string $mime): string
    {
        if (extension_loaded('gd')) {
            $resized = $this->resizeWithGd($rawBytes, $realPath, $mime);
            if ($resized !== null) {
                return $resized;
            }
        }

        if (strlen($rawBytes) > self::MAX_RAW_FALLBACK_BYTES) {
            throw ValidationException::withMessages([
                'image' => ['Please choose a smaller or resized image file.'],
            ]);
        }

        return 'data:'.$mime.';base64,'.base64_encode($rawBytes);
    }

    private function resizeWithGd(string $rawBytes, string $realPath, string $mime): ?string
    {
        $source = @imagecreatefromstring($rawBytes);
        if (! $source) {
            return null;
        }

        try {
            if ($mime === 'image/jpeg') {
                $source = $this->applyExifOrientation($source, $realPath);
            }

            $srcW = imagesx($source);
            $srcH = imagesy($source);
            if ($srcW <= 0 || $srcH <= 0) {
                return null;
            }

            $scale = min(self::MAX_DIMENSION / $srcW, self::MAX_DIMENSION / $srcH, 1.0);
            $dstW = max(1, (int) round($srcW * $scale));
            $dstH = max(1, (int) round($srcH * $scale));

            $canvas = imagecreatetruecolor($dstW, $dstH);
            if (! $canvas) {
                return null;
            }

            try {
                $usePng = $mime === 'image/png' || $mime === 'image/gif';

                if ($usePng) {
                    imagealphablending($canvas, false);
                    imagesavealpha($canvas, true);
                    $transparent = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
                    imagefilledrectangle($canvas, 0, 0, $dstW, $dstH, $transparent);
                } else {
                    $white = imagecolorallocate($canvas, 255, 255, 255);
                    imagefilledrectangle($canvas, 0, 0, $dstW, $dstH, $white);
                }

                imagecopyresampled($canvas, $source, 0, 0, 0, 0, $dstW, $dstH, $srcW, $srcH);

                if ($usePng) {
                    $pngBytes = $this->captureOutput(fn () => imagepng($canvas, null, 6));
                    if ($pngBytes !== '' && strlen($pngBytes) <= self::MAX_RAW_FALLBACK_BYTES) {
                        return 'data:image/png;base64,'.base64_encode($pngBytes);
                    }

                    // Flatten onto white before falling back to JPEG so transparent pixels stay clean.
                    $flat = imagecreatetruecolor($dstW, $dstH);
                    if ($flat) {
                        try {
                            $white = imagecolorallocate($flat, 255, 255, 255);
                            imagefilledrectangle($flat, 0, 0, $dstW, $dstH, $white);
                            imagecopy($flat, $canvas, 0, 0, 0, 0, $dstW, $dstH);
                            $jpegBytes = $this->captureOutput(fn () => imagejpeg($flat, null, self::JPEG_QUALITY));
                            if ($jpegBytes !== '') {
                                return 'data:image/jpeg;base64,'.base64_encode($jpegBytes);
                            }
                        } finally {
                            imagedestroy($flat);
                        }
                    }
                }

                $jpegBytes = $this->captureOutput(fn () => imagejpeg($canvas, null, self::JPEG_QUALITY));

                return $jpegBytes !== '' ? 'data:image/jpeg;base64,'.base64_encode($jpegBytes) : null;
            } finally {
                imagedestroy($canvas);
            }
        } finally {
            imagedestroy($source);
        }
    }

    private function applyExifOrientation(\GdImage $image, string $realPath): \GdImage
    {
        if (! function_exists('exif_read_data')) {
            return $image;
        }

        $exif = @exif_read_data($realPath);
        $orientation = is_array($exif) ? (int) ($exif['Orientation'] ?? 1) : 1;

        $angle = match ($orientation) {
            3 => 180,
            6 => -90,
            8 => 90,
            default => 0,
        };

        if ($angle === 0) {
            return $image;
        }

        $rotated = @imagerotate($image, $angle, 0);
        if (! $rotated) {
            return $image;
        }

        imagedestroy($image);

        return $rotated;
    }

    private function captureOutput(callable $writer): string
    {
        ob_start();
        $writer();

        return (string) ob_get_clean();
    }
}

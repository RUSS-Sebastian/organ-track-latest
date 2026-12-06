<?php

namespace App\Http\Resources;

use App\Services\OpenSignService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * An open warning sign to ask about. No warning level is sent: it stays on the server.
 *
 * @mixin \App\Models\OpenSign
 */
class OpenSignResource extends JsonResource
{
    public static $wrap = null;

    public function toArray(Request $request): array
    {
        $text = app(OpenSignService::class)->signText($this->resource);

        return [
            'id' => $this->id,
            'sign_code' => $this->sign_code,
            'sign_en' => $text['en'],
            'sign_mm' => $text['mm'],
            'sensitive' => $text['sensitive'],
        ];
    }
}

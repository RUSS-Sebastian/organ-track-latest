<?php

namespace App\Services;

/** Builds links to the SPA from config('app.frontend_url'), with or without a trailing slash. */
class FrontendUrl
{
    public static function to(string $path): string
    {
        return rtrim((string) config('app.frontend_url'), '/').$path;
    }

    /** The login page with a Google sign-in error, e.g. /login?google_error=failed&lang=en. */
    public static function googleError(string $reason, string $lang): string
    {
        return self::to('/login?google_error='.$reason.'&lang='.($lang === 'my' ? 'my' : 'en'));
    }
}

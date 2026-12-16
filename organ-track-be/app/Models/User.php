<?php

namespace App\Models;

use App\Notifications\ResetPasswordNotification;
use App\Notifications\VerifyEmailNotification;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements MustVerifyEmail
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'image',
        'gender',
        'google_id',
        'day_reset_hour',
        'privacy_mask_default',
    ];

    protected $hidden = [
        'password',
        'google_id',
        'remember_token',
        'avatar_data',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'day_reset_hour' => 'integer',
        'privacy_mask_default' => 'boolean',
    ];

    public function avatarUrl(): ?string
    {
        if (is_string($this->avatar_data) && $this->avatar_data !== '') {
            return $this->avatar_data;
        }

        return $this->image ? asset('storage/'.$this->image) : null;
    }

    public function healthProfile(): HasOne
    {
        return $this->hasOne(HealthProfile::class);
    }

    public function sendEmailVerificationNotification(): void
    {
        $this->notify(new VerifyEmailNotification);
    }

    public function sendPasswordResetNotification($token): void
    {
        $this->notify(new ResetPasswordNotification($token));
    }
}

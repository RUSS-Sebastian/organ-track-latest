<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Revocable, expiring read-only share token allowing a caregiver or family helper
 * to view a privacy-filtered 7-day wellness summary.
 */
class CaregiverShare extends Model
{
    protected $table = 'user_caregiver_shares';

    protected $hidden = ['token_hash'];

    protected $fillable = [
        'user_id',
        'token_hash',
        'label',
        'expires_at',
        'revoked_at',
        'last_viewed_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'revoked_at' => 'datetime',
        'last_viewed_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->whereNull('revoked_at')
            ->where(fn (Builder $sub) => $sub->whereNull('expires_at')->orWhere('expires_at', '>', now()));
    }

    public function isActive(): bool
    {
        return $this->revoked_at === null
            && ($this->expires_at === null || $this->expires_at->isFuture());
    }
}

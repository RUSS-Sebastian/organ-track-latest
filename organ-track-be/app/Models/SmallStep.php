<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One small habit step the user has chosen to practice daily.
 */
class SmallStep extends Model
{
    public const STATUS_ACTIVE = 'active';
    public const STATUS_ARCHIVED = 'archived';

    public const OUTCOME_DONE = 'done';
    public const OUTCOME_NOT_TODAY = 'not_today';

    protected $table = 'user_small_steps';

    protected $fillable = [
        'user_id',
        'habit_code',
        'title_en',
        'title_mm',
        'status',
        'started_on',
        'last_checked_on',
        'last_outcome',
        'streak_7d',
        'recent_outcomes',
    ];

    protected $casts = [
        'started_on' => 'date',
        'last_checked_on' => 'date',
        'streak_7d' => 'integer',
        'recent_outcomes' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }
}

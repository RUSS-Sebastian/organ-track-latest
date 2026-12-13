<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A warning sign or fever the user told us about, kept open and asked about each
 * day until they say they saw a doctor (or the fever is over).
 */
class OpenSign extends Model
{
    public const STATUS_ACTIVE = 'active';
    public const STATUS_FEVER_WATCH = 'fever_watch';
    public const STATUS_CLINIC_SEEN = 'clinic_seen';
    public const STATUS_RESOLVED = 'resolved';

    public const SOURCE_CHECK_IN = 'check_in';
    public const SOURCE_SYMPTOM_CHECK = 'symptom_check';

    protected $table = 'user_open_signs';

    protected $fillable = ['user_id', 'sign_code', 'source', 'symptom_check_id', 'status', 'opened_on', 'last_asked_on', 'fever_ended_on', 'resolved_on', 'snoozed_until'];

    protected $casts = [
        'opened_on' => 'date',
        'last_asked_on' => 'date',
        'fever_ended_on' => 'date',
        'resolved_on' => 'date',
        'snoozed_until' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function symptomCheck(): BelongsTo
    {
        return $this->belongsTo(SymptomCheck::class, 'symptom_check_id');
    }

    public function scopeOpen(Builder $query): Builder
    {
        return $query->whereIn('status', [self::STATUS_ACTIVE, self::STATUS_FEVER_WATCH]);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * A Symptom Check v2 episode record with deterministic triage,
 * user-selected answers, and non-blocking AI guidance.
 */
class SymptomCheck extends Model
{
    public const STATUS_ACTIVE = 'active';
    public const STATUS_RESOLVED = 'resolved';

    public const AI_PENDING = 'pending';
    public const AI_READY = 'ready';
    public const AI_FAILED = 'failed';

    protected $fillable = [
        'user_id',
        'status',
        'urgency_level',
        'ai_status',
        'sensitive',
        'title_en',
        'title_mm',
        'primary_areas',
        'checked_date',
        'checked_at',
        'answers_snapshot',
        'triage_result',
        'ai_guidance',
        'open_sign_ids',
        'saw_doctor_at',
    ];

    protected $casts = [
        'sensitive' => 'boolean',
        'primary_areas' => 'array',
        'checked_date' => 'date',
        'checked_at' => 'datetime',
        'answers_snapshot' => 'array',
        'triage_result' => 'array',
        'ai_guidance' => 'array',
        'open_sign_ids' => 'array',
        'saw_doctor_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function openSigns(): HasMany
    {
        return $this->hasMany(OpenSign::class, 'symptom_check_id');
    }
}

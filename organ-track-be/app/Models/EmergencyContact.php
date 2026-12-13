<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A user's own saved local charity ambulance, clinic, or trusted family emergency number (max 3 per user).
 */
class EmergencyContact extends Model
{
    public const MAX_PER_USER = 3;

    public const CATEGORIES = ['charity', 'family', 'clinic'];

    protected $table = 'user_emergency_contacts';

    protected $fillable = ['user_id', 'label', 'phone', 'category', 'note'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

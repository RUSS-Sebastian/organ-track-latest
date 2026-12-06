<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Question extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_type',
        'organ_id',
        'gender',
        'question_text_en',
        'question_text_mm',
        'question_type',
        'code',
        'config',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'config' => 'array',
    ];

    // Relationship with Organ
    public function organ()
{
    return $this->belongsTo(Organ::class, 'organ_id'); // organ_id in questions table
}
    public function options()
{
    return $this->hasMany(QuestionOption::class);
}

    /**
     * Questions asked to everyone plus those meant for this gender
     * ('male' or 'female', as in users.gender).
     */
    public function scopeForGender(Builder $query, string $gender): Builder
    {
        return $query->whereIn('gender', ['common', $gender]);
    }

}
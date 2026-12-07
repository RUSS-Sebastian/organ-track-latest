<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HealthReport extends Model
{
    protected $hidden = ['profile_snapshot', 'job_params'];

    protected $fillable = ['user_id', 'report_date', 'status', 'job_params', 'profile_snapshot', 'note'];

    protected function casts(): array
    {
        return [
            'note' => 'array',
            // Encrypted at rest; shape {"summary": string|null, "removed": string[]}.
            'profile_snapshot' => 'encrypted:array',
        ];
    }

    public function organs()
    {
        return $this->hasMany(HealthReportOrgan::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call([
            OrganSeeder::class,
            QuestionSeeder::class,
            CheckInQuestionSeeder::class,
        ]);

        // Default local test user (created only if it does not exist).
        $testUser = User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'gender' => 'male',
                'password' => Hash::make('password'),
            ],
        );
        if ($testUser->email_verified_at === null) {
            $testUser->forceFill(['email_verified_at' => now()])->save();
        }
    }
}

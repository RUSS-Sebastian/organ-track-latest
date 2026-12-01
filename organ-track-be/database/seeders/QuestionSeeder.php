<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class QuestionSeeder extends Seeder
{
    /**
     * Seed the question bank: 173 symptom questions (tied to an organ),
     * 62 daily check-in questions and their answer options, in English
     * and Burmese. Requires OrganSeeder first. Existing rows are left untouched.
     */
    public function run(): void
    {
        ReferenceData::insertMissing('questions');
        ReferenceData::insertMissing('question_options');
    }
}

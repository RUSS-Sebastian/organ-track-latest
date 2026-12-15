<?php

namespace Database\Seeders;

use App\Models\Question;
use App\Models\QuestionOption;
use Illuminate\Database\Seeder;

/**
 * Loads the researched check-in questions (check_in_bank.json, parsed from the
 * bank by `php artisan check-in:parse-bank`) with their schedule settings
 * (check_in_overlay.json, written by hand). Safe to run again: rows are matched
 * by question code and option number. Entries the overlay does not activate are
 * stored switched off. The old daily questions are switched off, never deleted.
 */
class CheckInQuestionSeeder extends Seeder
{
    public function run(): void
    {
        $bank = $this->json('check_in_bank.json');
        $overlay = $this->json('check_in_overlay.json');

        foreach ($bank as $entry) {
            $settings = $overlay[$entry['code']] ?? ['active' => false];
            $options = $entry['options'] !== [] ? $entry['options'] : ($settings['custom_options'] ?? []);

            $question = Question::updateOrCreate(
                ['code' => $entry['code']],
                [
                    'category_type' => 'Daily',
                    'organ_id' => null,
                    'gender' => $settings['gender'] ?? 'common',
                    'question_text_en' => $entry['english'],
                    'question_text_mm' => $entry['burmese'],
                    'question_type' => $entry['answer_type'],
                    'is_active' => (bool) ($settings['active'] ?? false),
                    'config' => $this->config($settings, $options),
                ]
            );

            $this->seedOptions($question, $options, $settings['option_levels'] ?? []);

            // Two-part questions (A, B ...) become one question per part the overlay lists, e.g. SIGN-FEVER-01A.
            foreach ($entry['parts'] ?? [] as $letter => $partOptions) {
                $key = $entry['code'].$letter;
                if (isset($overlay[$key])) {
                    $this->seedPart($key, $entry, $overlay[$key], $partOptions);
                }
            }

            foreach ($settings['custom_parts'] ?? [] as $suffix => $part) {
                $key = $entry['code'].$suffix;
                $this->seedPart($key, $entry, $part, $part['custom_options'] ?? []);
            }
        }

        // Switched off, not deleted: past answers point to these rows.
        Question::where('category_type', 'Daily')->whereNull('code')->update(['is_active' => false]);
    }

    private function seedPart(string $key, array $entry, array $part, array $defaultOptions): void
    {
        $partOptions = $defaultOptions !== [] ? $defaultOptions : ($part['custom_options'] ?? []);
        $partQuestion = Question::updateOrCreate(
            ['code' => $key],
            [
                'category_type' => 'Daily',
                'organ_id' => null,
                'gender' => $part['gender'] ?? 'common',
                'question_text_en' => $part['text_en'] ?? $entry['english'],
                'question_text_mm' => $part['text_mm'] ?? $entry['burmese'],
                'question_type' => $part['type'] ?? 'single',
                'is_active' => (bool) ($part['active'] ?? false),
                'config' => $this->config($part, $partOptions),
            ]
        );
        $this->seedOptions($partQuestion, $partOptions, $part['option_levels'] ?? []);
    }

    private function seedOptions(Question $question, array $options, array $levels): void
    {
        foreach ($options as $option) {
            QuestionOption::updateOrCreate(
                ['question_id' => $question->id, 'option_no' => $option['option_no']],
                [
                    'option_text_en' => $option['english'],
                    'option_text_mm' => $option['burmese'],
                    'score' => 0,
                    'is_active' => true,
                    'warning_level' => $levels[(string) $option['option_no']] ?? null,
                    'meaning' => ($option['meaning'] ?? '') !== '' ? $option['meaning'] : null,
                ]
            );
        }
    }

    /** The settings the app reads at run time. */
    private function config(array $settings, array $options): ?array
    {
        $keys = [
            'cadence_days', 'device_cadence_days', 'priority', 'eligible_if', 'exclude_if_pregnant', 'triggered_by',
            'items', 'number', 'exclusive', 'option_order', 'private', 'sensitive', 'skippable', 'option_gender', 'option_requires',
            'no_store', 'follow_up_only', 'min_pregnancy_weeks', 'note',
        ];
        $config = array_intersect_key($settings, array_flip($keys));

        // Body-area group of each option (the warning-signs screen lists them by area).
        $areas = [];
        foreach ($options as $option) {
            if (isset($option['area'])) {
                $areas[(string) $option['option_no']] = $option['area'];
            }
        }
        if ($areas !== []) {
            $config['option_areas'] = $areas;
        }

        return $config === [] ? null : $config;
    }

    private function json(string $file): array
    {
        return json_decode(file_get_contents(__DIR__.'/data/'.$file), true, flags: JSON_THROW_ON_ERROR);
    }
}

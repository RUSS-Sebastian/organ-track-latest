<?php

namespace Tests\Feature;

use App\Http\Resources\CheckInCardResource;
use App\Models\Question;
use App\Models\QuestionOption;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckInSeederTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
    }

    public function test_seed_creates_every_bank_entry_by_code(): void
    {
        $this->assertSame(92, Question::whereNotNull('code')->count());
        $this->assertSame(36, Question::where('code', 'like', 'SIGN-%')->count(), '24 bank entries plus the 12 part entries (FEVER/CHEST/COUGH/HEAT/PREG/WOMEN-02)');
        $this->assertSame(37, Question::where('code', 'SIGN-SCREEN-01')->first()->options()->count());
    }

    public function test_seeding_twice_creates_no_duplicates(): void
    {
        $questions = Question::count();
        $options = QuestionOption::count();

        $this->seed(CheckInQuestionSeeder::class);

        $this->assertSame($questions, Question::count());
        $this->assertSame($options, QuestionOption::count());
    }

    public function test_old_daily_questions_are_deactivated_not_deleted(): void
    {
        $old = Question::where('category_type', 'Daily')->whereNull('code');

        $this->assertSame(62, $old->count());
        $this->assertSame(0, (clone $old)->where('is_active', true)->count());
    }

    public function test_symptom_questions_untouched(): void
    {
        $this->assertSame(173, Question::where('category_type', 'Symptom')->count());
        $this->assertSame(173, Question::where('category_type', 'Symptom')->where('is_active', true)->count());
    }

    public function test_sweep_options_all_have_a_level_except_none_and_skip(): void
    {
        $options = Question::where('code', 'SIGN-SCREEN-01')->first()->options()->orderBy('option_no')->get();

        foreach ($options as $option) {
            if (in_array($option->option_no, [36, 37], true)) {
                $this->assertNull($option->warning_level, "option {$option->option_no}");
            } else {
                $this->assertContains($option->warning_level, config('check_in.level_order'), "option {$option->option_no}");
            }
        }
        $this->assertSame('emergency_now', $options->firstWhere('option_no', 5)->warning_level);
        $this->assertSame('emergency_now', $options->firstWhere('option_no', 26)->warning_level, 'the option text itself says confused or fainting');
    }

    public function test_exclusive_option_set_on_sweep(): void
    {
        $this->assertSame([37], Question::where('code', 'SIGN-SCREEN-01')->first()->config['exclusive']);
    }

    public function test_six_numeric_warning_entries_and_parts_are_seeded_cleanly(): void
    {
        $pain = Question::with('options')->where('code', 'ACT-PAIN-02')->firstOrFail();
        $this->assertTrue($pain->is_active);
        $this->assertSame('urgent_today', $pain->options->firstWhere('option_no', 3)->warning_level);
        $painB = Question::with('options')->where('code', 'ACT-PAIN-02B')->firstOrFail();
        $this->assertTrue($painB->is_active);
        $this->assertTrue($painB->config['follow_up_only'] ?? false);
        $this->assertSame('urgent_today', $painB->options->firstWhere('option_no', 2)->warning_level);

        $weight = Question::where('code', 'TREND-WEIGHT-01')->firstOrFail();
        $this->assertTrue($weight->is_active);
        $this->assertSame('kg', $weight->config['number']['unit'] ?? null);
        $this->assertSame('lb', $weight->config['number']['alt_units'][0]['unit'] ?? null);
        $weightB = Question::with('options')->where('code', 'TREND-WEIGHT-01B')->firstOrFail();
        $this->assertTrue($weightB->is_active);
        $this->assertSame('urgent_today', $weightB->options->firstWhere('option_no', 1)->warning_level);

        $waist = Question::where('code', 'TREND-WAIST-01')->firstOrFail();
        $this->assertTrue($waist->is_active);
        $this->assertSame('cm', $waist->config['number']['unit'] ?? null);
        $this->assertSame('in', $waist->config['number']['default_unit'] ?? null);

        $bpParent = Question::where('code', 'TREND-BP-01')->firstOrFail();
        $this->assertFalse($bpParent->is_active);
        $bpA = Question::where('code', 'TREND-BP-01A')->firstOrFail();
        $bpB = Question::with('options')->where('code', 'TREND-BP-01B')->firstOrFail();
        $bpC = Question::with('options')->where('code', 'TREND-BP-01C')->firstOrFail();
        $bpD = Question::with('options')->where('code', 'TREND-BP-01D')->firstOrFail();
        $this->assertTrue($bpA->is_active);
        $this->assertCount(4, $bpB->options);
        $this->assertTrue($bpB->config['number']['pair'] ?? false);
        $this->assertSame('emergency_now', $bpC->options->firstWhere('option_no', 1)->warning_level);
        $this->assertSame('see_soon', $bpD->options->firstWhere('option_no', 2)->warning_level);

        $sugarParent = Question::where('code', 'TREND-SUGAR-01')->firstOrFail();
        $this->assertFalse($sugarParent->is_active);
        $sugarA = Question::where('code', 'TREND-SUGAR-01A')->firstOrFail();
        $sugarB = Question::where('code', 'TREND-SUGAR-01B')->firstOrFail();
        $sugarR = Question::where('code', 'TREND-SUGAR-01R')->firstOrFail();
        $sugarC = Question::with('options')->where('code', 'TREND-SUGAR-01C')->firstOrFail();
        $this->assertTrue($sugarA->is_active);
        $this->assertSame('GATE-DIAB-01', $sugarA->config['eligible_if']['requires'][0]['code'] ?? null);
        $this->assertTrue($sugarB->is_active);
        $this->assertSame('mg/dL', $sugarR->config['number']['unit'] ?? null);
        $this->assertSame('mmol/L', $sugarR->config['number']['alt_units'][0]['unit'] ?? null);
        $this->assertSame('emergency_now', $sugarC->options->firstWhere('option_no', 1)->warning_level);

        $hba1c = Question::where('code', 'TREND-SUGAR-02')->firstOrFail();
        $hba1cB = Question::where('code', 'TREND-SUGAR-02B')->firstOrFail();
        $this->assertTrue($hba1c->is_active);
        $this->assertSame('%', $hba1cB->config['number']['unit'] ?? null);
    }

    public function test_every_active_question_has_cadence_and_both_languages(): void
    {
        $active = Question::whereNotNull('code')->where('is_active', true)->get();

        $this->assertGreaterThan(25, $active->count());
        foreach ($active as $question) {
            $this->assertGreaterThan(0, $question->config['cadence_days'] ?? 0, $question->code);
            $this->assertNotSame('', trim($question->question_text_en), $question->code);
            $this->assertNotSame('', trim($question->question_text_mm), $question->code);
            foreach ($question->options as $option) {
                $this->assertNotSame('', trim($option->option_text_mm), "{$question->code} option {$option->option_no}");
            }
        }
    }

    public function test_core_and_gate_codes_in_config_are_active_questions(): void
    {
        $codes = array_merge(config('check_in.core'), config('check_in.gate_order'));

        $this->assertSame(count($codes), Question::whereIn('code', $codes)->where('is_active', true)->count());
    }

    public function test_fever_parts_are_seeded(): void
    {
        $a = Question::where('code', 'SIGN-FEVER-01A')->firstOrFail();
        $b = Question::where('code', 'SIGN-FEVER-01B')->firstOrFail();

        $this->assertSame('single', $a->question_type);
        $this->assertStringStartsWith('Do you still have the fever', $a->question_text_en);
        $this->assertSame([1 => 'watch', 2 => 'urgent_today', 3 => 'watch', 4 => 'watch'], $a->options()->orderBy('option_no')->pluck('warning_level', 'option_no')->all());

        $this->assertSame('multiple', $b->question_type);
        $this->assertStringStartsWith('Do you have any of these now', $b->question_text_en);
        $this->assertSame([11], $b->config['exclusive']);
        $levels = $b->options()->orderBy('option_no')->pluck('warning_level', 'option_no')->all();
        $this->assertCount(11, $levels);
        foreach (range(1, 8) as $no) {
            $this->assertSame('emergency_now', $levels[$no], "B{$no}");
        }
        $this->assertSame('see_soon', $levels[9]);
        $this->assertSame('urgent_today', $levels[10]);
        $this->assertNull($levels[11]);

        foreach ([$a, $b] as $question) {
            $this->assertTrue($question->is_active);
            $this->assertTrue($question->config['follow_up_only']);
        }
        $parent = Question::where('code', 'SIGN-FEVER-01')->firstOrFail();
        $this->assertFalse($parent->is_active);
        $this->assertSame(0, $parent->options()->count());
    }

    public function test_five_lifestyle_habits_are_active_and_serialized_with_rows_and_triggers(): void
    {
        $food = Question::with('options')->where('code', 'ACT-FOOD-01')->firstOrFail();
        $this->assertTrue($food->is_active);
        $this->assertSame('number', $food->question_type);
        $this->assertTrue($food->config['number']['rows'] ?? false);
        $this->assertCount(2, $food->options);
        $this->assertSame([1, 2], $food->options->sortBy('option_no')->pluck('option_no')->values()->all());
        $foodCard = CheckInCardResource::make($food)->resolve();
        $this->assertCount(2, $foodCard['options']);

        $drink = Question::with('options')->where('code', 'ACT-DRINK-02')->firstOrFail();
        $this->assertTrue($drink->is_active);
        $this->assertTrue($drink->config['number']['rows'] ?? false);
        $this->assertCount(8, $drink->options);
        $this->assertCount(8, CheckInCardResource::make($drink)->resolve()['options']);

        $tob = Question::with('options')->where('code', 'ACT-TOB-01')->firstOrFail();
        $this->assertTrue($tob->is_active);
        $this->assertTrue($tob->config['sensitive'] ?? false);
        $this->assertSame('GATE-TOB-01', $tob->config['eligible_if']['requires'][0]['code'] ?? null);
        $this->assertTrue($tob->config['number']['rows'] ?? false);
        $this->assertCount(4, CheckInCardResource::make($tob)->resolve()['options']);

        $alc = Question::with('options')->where('code', 'ACT-ALC-02')->firstOrFail();
        $this->assertTrue($alc->is_active);
        $this->assertTrue($alc->config['follow_up_only'] ?? false);
        $this->assertTrue($alc->config['sensitive'] ?? false);
        $this->assertTrue($alc->config['skippable'] ?? false);
        $this->assertSame(['code' => 'ACT-ALC-01', 'min_value' => 1], $alc->config['triggered_by'] ?? null);
        $alcCard = CheckInCardResource::make($alc)->resolve();
        $this->assertCount(6, $alcCard['options']);
        $this->assertSame(['code' => 'ACT-ALC-01', 'min_value' => 1], $alcCard['triggered_by']);

        $heat = Question::with('options')->where('code', 'ACT-HEAT-02')->firstOrFail();
        $this->assertTrue($heat->is_active);
        $this->assertSame('multiple', $heat->question_type);
        $this->assertTrue($heat->config['follow_up_only'] ?? false);
        $this->assertSame([7, 8], $heat->config['exclusive'] ?? null);
        $this->assertSame(['code' => 'ACT-HEAT-01', 'options' => [2, 3, 4]], $heat->config['triggered_by'] ?? null);
        $heatCard = CheckInCardResource::make($heat)->resolve();
        $this->assertCount(8, $heatCard['options']);
        $this->assertSame(['code' => 'ACT-HEAT-01', 'options' => [2, 3, 4]], $heatCard['triggered_by']);

        $this->assertContains('ACT-FOOD-01', config('check_in.core'));
        $this->assertContains('ACT-DRINK-02', config('check_in.core'));
    }

    public function test_mood_phq2_and_gad2_are_active_with_two_items_and_four_options(): void
    {
        foreach (['MOOD-PHQ-01', 'MOOD-GAD-01'] as $code) {
            $question = Question::with('options')->where('code', $code)->firstOrFail();
            $this->assertTrue($question->is_active, $code);
            $this->assertSame(14, $question->config['cadence_days'] ?? null, $code);
            $this->assertTrue($question->config['sensitive'] ?? false, $code);
            $this->assertTrue($question->config['skippable'] ?? false, $code);
            $this->assertCount(2, $question->config['items'] ?? [], $code);
            $this->assertCount(4, $question->options, $code);

            $card = CheckInCardResource::make($question)->resolve();
            $this->assertCount(2, $card['items'] ?? [], $code);
            $this->assertCount(4, $card['options'], $code);
        }
    }

    public function test_pregnancy_weeks_follow_up_and_side_sleep_are_active(): void
    {
        $weeks = Question::where('code', 'GATE-PREG-01B')->firstOrFail();
        $this->assertTrue($weeks->is_active);
        $this->assertSame('female', $weeks->gender);
        $this->assertSame('number', $weeks->question_type);
        $this->assertTrue($weeks->config['follow_up_only'] ?? false);
        $this->assertSame(['code' => 'GATE-PREG-01', 'options' => [1]], $weeks->config['triggered_by'] ?? null);
        $this->assertSame(['unit' => 'weeks', 'min' => 1, 'max' => 42, 'step' => 1], $weeks->config['number'] ?? null);

        $sleep = Question::with('options')->where('code', 'ACT-SLEEP-04')->firstOrFail();
        $this->assertTrue($sleep->is_active);
        $this->assertSame('female', $sleep->gender);
        $this->assertSame(7, $sleep->config['cadence_days'] ?? null);
        $this->assertSame(28, $sleep->config['min_pregnancy_weeks'] ?? null);
        $this->assertCount(3, $sleep->options);
    }

    public function test_all_22_sign_follow_up_drills_are_active_follow_up_only_with_expected_levels(): void
    {
        $drills = [
            'SIGN-STROKE-01', 'SIGN-BREATH-01', 'SIGN-MOUTH-01', 'SIGN-THROAT-01',
            'SIGN-BOWEL-01', 'SIGN-URINE-01', 'SIGN-LIVER-01', 'SIGN-SWELL-01',
            'SIGN-SKIN-01', 'SIGN-WEIGHT-01', 'SIGN-SUGAR-01', 'SIGN-SUGAR-02',
            'SIGN-FAINT-01', 'SIGN-WOMEN-01', 'SIGN-BREAST-01', 'SIGN-MEN-01',
            'SIGN-GENITAL-01', 'SIGN-CHEST-01A', 'SIGN-CHEST-01B', 'SIGN-COUGH-01A',
            'SIGN-COUGH-01B', 'SIGN-HEAT-01A', 'SIGN-HEAT-01B', 'SIGN-PREG-01A',
            'SIGN-PREG-01B', 'SIGN-WOMEN-02A', 'SIGN-WOMEN-02B',
        ];
        $this->assertCount(27, $drills);

        foreach ($drills as $code) {
            $q = Question::with('options')->where('code', $code)->firstOrFail();
            $this->assertTrue($q->is_active, $code);
            $this->assertTrue($q->config['follow_up_only'] ?? false, $code);
            $this->assertNotEmpty($q->config['triggered_by']['code'] ?? null, $code);
        }

        foreach (['SIGN-CHEST-01', 'SIGN-COUGH-01', 'SIGN-HEAT-01', 'SIGN-PREG-01', 'SIGN-WOMEN-02'] as $parent) {
            $this->assertFalse(Question::where('code', $parent)->value('is_active'), $parent);
        }

        foreach (['SIGN-WOMEN-01', 'SIGN-WOMEN-02A', 'SIGN-WOMEN-02B', 'SIGN-BREAST-01', 'SIGN-MEN-01', 'SIGN-GENITAL-01'] as $sensitive) {
            $q = Question::where('code', $sensitive)->firstOrFail();
            $this->assertTrue($q->config['sensitive'] ?? false, $sensitive);
            $this->assertTrue($q->config['skippable'] ?? false, $sensitive);
        }

        $stroke = Question::with('options')->where('code', 'SIGN-STROKE-01')->firstOrFail();
        $this->assertSame('emergency_now', $stroke->options->firstWhere('option_no', 5)->warning_level);
        $chestB = Question::with('options')->where('code', 'SIGN-CHEST-01B')->firstOrFail();
        $this->assertSame('emergency_now', $chestB->options->firstWhere('option_no', 1)->warning_level);
        $pregB = Question::with('options')->where('code', 'SIGN-PREG-01B')->firstOrFail();
        $this->assertSame('emergency_now', $pregB->options->firstWhere('option_no', 8)->warning_level);
    }

    public function test_heat_follow_up_includes_unconscious_and_fainted_options_in_order_and_sleep_breathing_has_levels(): void
    {
        $heatB = Question::with('options')->where('code', 'SIGN-HEAT-01B')->firstOrFail();
        $this->assertSame('emergency_now', $heatB->options->firstWhere('option_no', 2)?->warning_level);
        $this->assertSame('Not waking up / unconscious', $heatB->options->firstWhere('option_no', 2)?->option_text_en);
        $this->assertSame('urgent_today', $heatB->options->firstWhere('option_no', 22)?->warning_level);
        $this->assertSame('Fainted and quickly woke up', $heatB->options->firstWhere('option_no', 22)?->option_text_en);

        $card = CheckInCardResource::make($heatB)->resolve();
        $this->assertSame([1, 2, 22, 3, 4, 5, 6, 7, 8, 9, 10, 11], array_column($card['options']->all(), 'option_no'));

        $sleep = Question::with('options')->where('code', 'ACT-SLEEP-03')->firstOrFail();
        $this->assertNull($sleep->options->firstWhere('option_no', 1)?->warning_level);
        $this->assertSame('watch', $sleep->options->firstWhere('option_no', 2)?->warning_level);
        $this->assertSame('see_soon', $sleep->options->firstWhere('option_no', 3)?->warning_level);
        $this->assertSame('see_soon', $sleep->options->firstWhere('option_no', 4)?->warning_level);
        $this->assertSame('see_soon', $sleep->options->firstWhere('option_no', 5)?->warning_level);
        $this->assertNull($sleep->options->firstWhere('option_no', 6)?->warning_level);
        $this->assertNull($sleep->options->firstWhere('option_no', 7)?->warning_level);
    }
}

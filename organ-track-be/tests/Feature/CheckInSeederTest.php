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
        $this->assertSame(70, Question::whereNotNull('code')->count());
        $this->assertSame(26, Question::where('code', 'like', 'SIGN-%')->count(), '24 bank entries plus the two fever parts');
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

    public function test_no_active_question_has_a_numeric_warning_rule(): void
    {
        foreach (['TREND-BP-01', 'TREND-SUGAR-01', 'TREND-SUGAR-02', 'TREND-WEIGHT-01', 'TREND-WAIST-01', 'ACT-PAIN-02'] as $code) {
            $this->assertFalse(Question::where('code', $code)->first()->is_active, $code);
        }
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
}

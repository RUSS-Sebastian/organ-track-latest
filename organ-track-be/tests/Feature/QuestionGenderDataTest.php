<?php

namespace Tests\Feature;

use App\Models\Question;
use App\Models\QuestionOption;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * questions.gender: which daily questions are asked to men, to women, or to everyone.
 */
class QuestionGenderDataTest extends TestCase
{
    use RefreshDatabase;

    private const MIGRATION = 'migrations/2026_11_23_000000_add_gender_to_questions_table.php';

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed([OrganSeeder::class, QuestionSeeder::class]);
    }

    public function test_the_gender_column_defaults_to_common(): void
    {
        $id = DB::table('questions')->insertGetId([
            'category_type' => 'Symptom',
            'organ_id' => 1,
            'question_text_en' => 'Test question',
            'question_text_mm' => 'Test question',
            'question_type' => 'single',
            'is_active' => 1,
        ]);

        $this->assertSame('common', DB::table('questions')->where('id', $id)->value('gender'));
    }

    public function test_the_seed_data_marks_the_four_gendered_daily_questions(): void
    {
        $this->assertSame([208, 214, 216], Question::where('gender', 'female')->orderBy('id')->pluck('id')->all());
        $this->assertSame([235], Question::where('gender', 'male')->orderBy('id')->pluck('id')->all());
    }

    public function test_the_i_am_male_options_are_switched_off(): void
    {
        $this->assertSame(0, QuestionOption::whereIn('id', [748, 749, 750])->where('is_active', true)->count());
        $this->assertSame(3, QuestionOption::where('is_active', false)->count());
    }

    public function test_for_gender_keeps_common_and_own_gender_questions(): void
    {
        $daily = fn () => Question::where('category_type', 'Daily')->where('is_active', true);

        $male = $daily()->forGender('male')->pluck('id');
        $this->assertCount(59, $male);
        $this->assertTrue($male->contains(235));
        $this->assertFalse($male->contains(208));

        $female = $daily()->forGender('female')->pluck('id');
        $this->assertCount(61, $female);
        $this->assertTrue($female->contains(208));
        $this->assertFalse($female->contains(235));
    }

    public function test_running_the_migration_again_repairs_existing_rows(): void
    {
        Question::whereIn('id', [208, 214, 216, 235])->update(['gender' => 'common']);
        QuestionOption::whereIn('id', [748, 749, 750])->update(['is_active' => true]);

        (require database_path(self::MIGRATION))->up();

        $this->assertSame([208, 214, 216], Question::where('gender', 'female')->orderBy('id')->pluck('id')->all());
        $this->assertSame([235], Question::where('gender', 'male')->orderBy('id')->pluck('id')->all());
        $this->assertSame(0, QuestionOption::whereIn('id', [748, 749, 750])->where('is_active', true)->count());
    }
}

<?php

namespace Tests\Feature;

use App\Models\Question;
use App\Models\User;
use App\Models\UserAnswer;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class CheckInSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_columns_exist(): void
    {
        $this->assertTrue(Schema::hasColumns('questions', ['code', 'config']));
        $this->assertTrue(Schema::hasColumns('question_options', ['option_no', 'warning_level', 'meaning']));
        $this->assertTrue(Schema::hasColumns('user_answers', ['answer_value', 'answer_status']));
    }

    public function test_answer_without_option_can_be_saved(): void
    {
        $user = User::factory()->create();
        $question = $this->question('ACT-X-01', 'number');

        $answer = UserAnswer::create([
            'user_id' => $user->id, 'question_id' => $question->id, 'option_id' => null,
            'answer_value' => '7', 'answered_date' => now(),
        ]);

        $this->assertNull($answer->fresh()->option_id);
        $this->assertSame('7', $answer->fresh()->answer_value);
    }

    public function test_question_code_must_be_unique(): void
    {
        $this->question('ACT-X-01', 'single');

        $this->expectException(QueryException::class);
        $this->question('ACT-X-01', 'single');
    }

    public function test_existing_answers_default_to_answered_status(): void
    {
        $user = User::factory()->create();
        $question = $this->question('ACT-X-02', 'number');

        $answer = UserAnswer::create([
            'user_id' => $user->id, 'question_id' => $question->id, 'answered_date' => now(),
        ]);

        $this->assertSame('answered', $answer->fresh()->answer_status);
    }

    public function test_number_question_type_and_config_cast(): void
    {
        $question = $this->question('ACT-X-03', 'number', ['cadence_days' => 1]);

        $this->assertSame('number', $question->fresh()->question_type);
        $this->assertSame(['cadence_days' => 1], $question->fresh()->config);
    }

    private function question(string $code, string $type, ?array $config = null): Question
    {
        return Question::create([
            'category_type' => 'Daily', 'gender' => 'common', 'code' => $code,
            'question_text_en' => 'Q', 'question_text_mm' => 'Q', 'question_type' => $type,
            'config' => $config, 'is_active' => true,
        ]);
    }
}

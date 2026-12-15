<?php

namespace Tests\Feature;

use App\Models\Organ;
use App\Models\Question;
use App\Services\HabitLinks;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HabitLinksTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
    }

    private function entries(): array
    {
        return app(HabitLinks::class)->entries();
    }

    public function test_every_code_option_and_organ_exists(): void
    {
        $entries = $this->entries();
        $this->assertGreaterThan(20, count($entries));
        $organs = Organ::pluck('name')->all();

        foreach ($entries as $code => $entry) {
            $question = Question::with('options')->where('code', $code)->first();
            $this->assertNotNull($question, "{$code} is not a seeded question");
            $this->assertContains($entry['period'], ['day', 'period'], $code);
            $this->assertContains($entry['rule'], ['majority', 'any'], $code);
            $this->assertNotSame('', $entry['title_en'], $code);
            $this->assertNotSame('', $entry['title_mm'], $code);
            $this->assertNotEmpty($entry['links'], $code);
            $numbers = $question->options->pluck('option_no')->all();

            foreach ($entry['links'] as $link) {
                $this->assertContains($link['organ'], $organs, "{$code} {$link['organ']}");
                $this->assertContains($link['effect'], ['harms', 'helps'], $code);
                $this->assertContains($link['strength'], ['strong', 'moderate', 'weak'], $code);
                $this->assertContains($link['condition'] ?? null, [null, 'pregnant', 'pregnant_20w', 'pregnant_28w'], $code);
                $this->assertNotSame('', $link['reason_en'], $code);
                $this->assertNotSame('', $link['reason_mm'], $code);
                $hasOptions = ! empty($link['options']);
                $hasValue = ! empty($link['value']);
                $this->assertTrue($hasOptions xor $hasValue, "{$code} {$link['organ']} needs options or a value, not both");
                foreach ($link['options'] ?? [] as $no) {
                    $this->assertContains($no, $numbers, "{$code} has no option {$no}");
                }
            }
        }
    }

    public function test_every_linked_organ_is_named_in_the_bank_row(): void
    {
        $rows = $this->bankRows();

        foreach ($this->entries() as $code => $entry) {
            $source = $code === 'GATE-TOB-01' ? 'ACT-TOB-01' : $code;
            $this->assertArrayHasKey($source, $rows, "no Organ links row for {$source}");
            foreach ($entry['links'] as $link) {
                $this->assertStringContainsString($link['organ'], $rows[$source], "{$code}: the bank does not link {$link['organ']}");
            }
        }
    }

    public function test_any_rule_only_for_alcohol_tobacco_and_betel(): void
    {
        foreach ($this->entries() as $code => $entry) {
            if ($entry['rule'] === 'any') {
                $this->assertMatchesRegularExpression('/^(ACT-ALC-|ACT-TOB-|ACT-BETEL-|GATE-TOB-)/', $code);
            }
        }
        $this->assertSame('any', $this->entries()['ACT-ALC-01']['rule']);
    }

    public function test_not_sure_options_are_marked_and_never_linked(): void
    {
        $this->assertContains(5, $this->entries()['ACT-FOOD-05']['no_info']);
        foreach ($this->entries() as $code => $entry) {
            foreach ($entry['links'] as $link) {
                $this->assertSame([], array_values(array_intersect($entry['no_info'], $link['options'] ?? [])), $code);
            }
        }
    }

    public function test_sleep_apnoea_signs_are_not_linked(): void
    {
        $this->assertArrayNotHasKey('ACT-SLEEP-03', $this->entries());
        $this->assertStringContainsString('ACT-SLEEP-03', implode(' ', app(HabitLinks::class)->omitted()));
    }

    public function test_gates_that_rule_a_habit_out_exist(): void
    {
        foreach (['ACT-ALC-01' => 'GATE-ALC-01', 'ACT-BETEL-01' => 'GATE-BETEL-01', 'ACT-TOB-01' => 'GATE-TOB-01'] as $code => $gate) {
            $rule = $this->entries()[$code]['ruled_out_by'];
            $this->assertSame($gate, $rule['code']);
            $numbers = Question::with('options')->where('code', $gate)->firstOrFail()->options->pluck('option_no')->all();
            foreach ($rule['options'] as $no) {
                $this->assertContains($no, $numbers, "{$gate} has no option {$no}");
            }
        }
    }

    public function test_tobacco_in_betel_quid_is_recorded_as_not_covered(): void
    {
        $this->assertStringContainsString('tobacco in the quid', implode(' ', app(HabitLinks::class)->omitted()));
    }

    public function test_fried_food_links_only_sourced_options(): void
    {
        foreach ($this->entries()['ACT-FOOD-03']['links'] as $link) {
            $this->assertSame([3, 4], $link['options']);
        }
    }

    public function test_the_tobacco_gate_stands_in_for_the_cigarette_question(): void
    {
        $gate = $this->entries()['GATE-TOB-01'];

        $this->assertSame('ACT-TOB-01', $gate['only_while_inactive']);
        $this->assertNull($gate['max_age_days']);
        $this->assertSame([3], $gate['links'][0]['options']);
        $this->assertEqualsCanonicalizing(
            array_column($this->entries()['ACT-TOB-01']['links'], 'organ'),
            array_column($gate['links'], 'organ'),
        );
    }

    /** @return array<string, string> code => that entry's "Organ links" row */
    private function bankRows(): array
    {
        $rows = [];
        $code = null;
        foreach (file(base_path('../docs/reviews/research/check-in-questions.md')) as $line) {
            if (str_starts_with($line, '#')) {
                // Every heading ends the entry before it, so another section's row is never attributed to it.
                $code = preg_match('/^##+ .*?\b((?:ACT|GATE)-[A-Z]+-\d+)/', $line, $m) ? $m[1] : null;
            } elseif ($code && str_starts_with($line, '| Organ links |')) {
                $rows[$code] = $line;
            }
        }

        return $rows;
    }
}

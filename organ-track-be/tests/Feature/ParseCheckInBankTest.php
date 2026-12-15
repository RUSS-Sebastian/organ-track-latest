<?php

namespace Tests\Feature;

use App\Console\Commands\ParseCheckInBank;
use Tests\TestCase;

class ParseCheckInBankTest extends TestCase
{
    private function entries(): array
    {
        $entries = ParseCheckInBank::parse(file_get_contents(base_path('tests/fixtures/check_in_bank_sample.md')));

        return collect($entries)->keyBy('code')->all();
    }

    public function test_parses_entry_codes_and_titles(): void
    {
        $entries = $this->entries();

        $this->assertSame(['ACT-DRINK-01', 'SIGN-SCREEN-01', 'GATE-PREG-01'], array_keys($entries));
        $this->assertSame('Plain water', $entries['ACT-DRINK-01']['title']);
        $this->assertSame('Water and drinks', $entries['ACT-DRINK-01']['area']);
        $this->assertStringStartsWith('Today, how many glasses', $entries['ACT-DRINK-01']['english']);
    }

    public function test_strips_native_speaker_mark_from_burmese(): void
    {
        $burmese = $this->entries()['GATE-PREG-01']['burmese'];

        $this->assertStringNotContainsString('native speaker', $burmese);
        $this->assertStringStartsWith('အခု ကိုယ်ဝန်', $burmese);
    }

    public function test_number_entry_has_no_options(): void
    {
        $entry = $this->entries()['ACT-DRINK-01'];

        $this->assertSame('number', $entry['answer_type']);
        $this->assertSame([], $entry['options']);
    }

    public function test_option_table_maps_columns_by_header(): void
    {
        $gate = $this->entries()['GATE-PREG-01']['options'];
        $this->assertCount(4, $gate);
        $this->assertSame(1, $gate[0]['option_no']);
        $this->assertSame('Yes', $gate[0]['english']);
        $this->assertStringStartsWith('pregnancy versions', $gate[0]['meaning']);

        // The sweep table has an extra "Area" column before English.
        $sweep = $this->entries()['SIGN-SCREEN-01']['options'];
        $this->assertCount(3, $sweep);
        $this->assertStringStartsWith('Suddenly: one side of the face', $sweep[0]['english']);
        $this->assertSame('Head and brain', $sweep[0]['area']);
        $this->assertStringContainsString('stroke', $sweep[0]['meaning']);
    }

    public function test_multiple_choice_and_single_choice_detected(): void
    {
        $entries = $this->entries();

        $this->assertSame('multiple', $entries['SIGN-SCREEN-01']['answer_type']);
        $this->assertSame('single', $entries['GATE-PREG-01']['answer_type']);
        $this->assertNotEmpty($entries['GATE-PREG-01']['notes']);
    }

    public function test_real_bank_has_68_entries_and_24_sign_entries(): void
    {
        $path = base_path('../docs/reviews/research/check-in-questions.md');
        if (! is_file($path)) {
            $this->markTestSkipped('The research bank is not in this checkout.');
        }

        $entries = collect(ParseCheckInBank::parse(file_get_contents($path)));

        $this->assertCount(68, $entries);
        $this->assertSame(24, $entries->filter(fn ($e) => str_starts_with($e['code'], 'SIGN-'))->count());
        $this->assertCount(37, $entries->firstWhere('code', 'SIGN-SCREEN-01')['options']);
        $this->assertTrue($entries->every(fn ($e) => $e['english'] !== '' && $e['burmese'] !== ''));
    }

    public function test_lettered_rows_become_parts(): void
    {
        $md = "### SIGN-FEVER-01 — Fever
| Field | Value |
|---|---|
| English | q |
| Answer type | single choice (part A), then multiple choice (part B) |

Part A

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| A1 | Fever now | x | keep watching | p |
| A3 | Gone | x | watch | p |

Part B

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| B10 | Pain | x | urgent, today | p |
";

        $entry = ParseCheckInBank::parse($md)[0];

        $this->assertSame([], $entry['options']);
        $this->assertSame([1, 3], array_column($entry['parts']['A'], 'option_no'));
        $this->assertSame(10, $entry['parts']['B'][0]['option_no']);
        $this->assertSame('Pain', $entry['parts']['B'][0]['english']);
    }

    public function test_entries_without_letters_have_no_parts_key(): void
    {
        $this->assertArrayNotHasKey('parts', $this->entries()['ACT-DRINK-01']);
        $this->assertArrayNotHasKey('parts', $this->entries()['GATE-PREG-01']);
    }

    public function test_sublettered_part_rows_map_to_expected_option_numbers(): void
    {
        $md = "### SIGN-HEAT-01 — Signs after being in the heat
| Field | Value |
|---|---|
| English | q |
| Answer type | single choice (part A), then multiple choice (part B) |

Part B

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| B1 | Confused | c | emergency now | p |
| B2a | Not waking up / unconscious | u | emergency now | p |
| B2b | Fainted and quickly woke up | f | urgent today | p |
| B3 | A fit | s | emergency now | p |
";

        $entry = ParseCheckInBank::parse($md)[0];

        $this->assertSame([1, 2, 22, 3], array_column($entry['parts']['B'], 'option_no'));
        $this->assertSame('Not waking up / unconscious', $entry['parts']['B'][1]['english']);
        $this->assertSame('Fainted and quickly woke up', $entry['parts']['B'][2]['english']);
    }
}

<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

/**
 * Turns the researched question bank (docs/research/check-in-questions.md)
 * into database/seeders/data/check_in_bank.json.
 *
 * Only the structure is read: code, texts, answer type and the option tables.
 * Cadence, eligibility and warning levels are prose in the bank, so they come
 * from the hand-written check_in_overlay.json instead.
 */
class ParseCheckInBank extends Command
{
    protected $signature = 'check-in:parse-bank {--source= : The bank markdown} {--out= : The JSON file to write}';

    protected $description = 'Parse the check-in question bank markdown into JSON for the seeder';

    private const NATIVE_MARK = "(needs a native speaker's check)";

    public function handle(): int
    {
        $source = $this->option('source') ?: base_path('../docs/reviews/research/check-in-questions.md');
        $out = $this->option('out') ?: database_path('seeders/data/check_in_bank.json');

        if (! is_file($source)) {
            $this->error("Bank not found: {$source}");

            return self::FAILURE;
        }

        $entries = self::parse(file_get_contents($source));
        file_put_contents($out, json_encode($entries, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)."\n");
        $this->info(count($entries).' entries written to '.$out);

        return self::SUCCESS;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function parse(string $markdown): array
    {
        $entries = [];
        $current = null;
        $inFields = false;
        $optionHeader = null;

        foreach (preg_split('/\R/u', $markdown) as $line) {
            if (preg_match('/^### ([A-Z]+-[A-Z0-9]+-\d+) — (.+)$/u', $line, $m)) {
                if ($current) {
                    $entries[] = self::finish($current);
                }
                $current = ['code' => $m[1], 'title' => trim($m[2]), 'fields' => [], 'options' => []];
                $inFields = false;
                $optionHeader = null;

                continue;
            }

            if (str_starts_with($line, '## ') || str_starts_with($line, '### ')) {
                // A heading that is not an entry ends the current entry.
                if ($current) {
                    $entries[] = self::finish($current);
                    $current = null;
                }

                continue;
            }

            if (! $current) {
                continue;
            }

            if (preg_match('/^\| Field \| Value \|/u', $line)) {
                $inFields = true;

                continue;
            }

            if (preg_match('/^\| # \|/u', $line)) {
                $inFields = false;
                $optionHeader = self::cells($line);

                continue;
            }

            if ($inFields && preg_match('/^\|\s*([^|]+?)\s*\|\s*(.*?)\s*\|\s*$/u', $line, $m) && ! str_starts_with($m[1], '---')) {
                $current['fields'][$m[1]] = $m[2];

                continue;
            }

            // Two-part questions number their rows A1, A2, B1 ... (or B2a, B2b); the letter names the part.
            if ($optionHeader && preg_match('/^\|\s*([A-Z])(\d+)([a-z])?\s*\|/u', $line, $m)) {
                $cells = array_slice(self::cells($line), 0, count($optionHeader));
                $row = array_combine($optionHeader, array_pad($cells, count($optionHeader), ''));
                $num = (int) $m[2];
                $sub = $m[3] ?? '';
                if ($sub !== '' && $sub !== 'a') {
                    $num = $num * 10 + (ord($sub) - ord('a') + 1);
                }
                $row['#'] = (string) $num;
                $current['parts'][$m[1]][] = self::optionRow($row);

                continue;
            }

            if ($optionHeader && preg_match('/^\|\s*\d+\s*\|/u', $line)) {
                $cells = array_slice(self::cells($line), 0, count($optionHeader));
                $row = array_combine($optionHeader, array_pad($cells, count($optionHeader), ''));
                $current['options'][] = self::optionRow($row);
            }
        }

        if ($current) {
            $entries[] = self::finish($current);
        }

        return $entries;
    }

    /** @return list<string> */
    private static function cells(string $line): array
    {
        return array_map('trim', explode('|', trim(trim($line), '|')));
    }

    private static function optionRow(array $row): array
    {
        $meaning = '';
        foreach ($row as $header => $value) {
            if (str_starts_with($header, 'Meaning') || in_array($header, ['Counts as', 'Points'], true)) {
                $meaning = $value;
            }
        }

        $option = [
            'option_no' => (int) $row['#'],
            'english' => $row['English'] ?? $row['English (exact)'] ?? '',
            'burmese' => self::burmese($row['Burmese'] ?? ''),
            'meaning' => $meaning,
        ];
        if (isset($row['Area'])) {
            $option['area'] = $row['Area'];
        }

        return $option;
    }

    private static function burmese(string $text): string
    {
        return trim(str_replace(self::NATIVE_MARK, '', $text));
    }

    private static function finish(array $entry): array
    {
        $fields = $entry['fields'];
        $answer = $fields['Answer type'] ?? '';

        $type = match (true) {
            str_starts_with($answer, 'number') => 'number',
            str_starts_with($answer, 'multiple choice') => 'multiple',
            default => 'single',
        };
        // Whatever follows the first choice type (follow-ups, rows, optional) is a note.
        $notes = preg_match('/^(single choice|multiple choice|number with unit)\s*[,;:(]?\s*(.*)$/u', $answer, $m) ? trim($m[2]) : '';

        $result = [
            'code' => $entry['code'],
            'title' => $entry['title'],
            'area' => $fields['Area'] ?? '',
            'english' => $fields['English'] ?? '',
            'burmese' => self::burmese($fields['Burmese'] ?? ''),
            'answer_type' => $type,
            'notes' => $notes,
            'options' => $entry['options'],
        ];
        if (! empty($entry['parts'])) {
            $result['parts'] = $entry['parts'];
        }

        return $result;
    }
}

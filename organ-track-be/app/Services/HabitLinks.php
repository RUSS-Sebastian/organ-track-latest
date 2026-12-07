<?php

namespace App\Services;

use RuntimeException;

/**
 * The habit -> organ links of the check-in bank (database/seeders/data/check_in_links.json).
 * Hand-curated from the bank's "Organ links" rows; keys starting with "_" are notes.
 */
class HabitLinks
{
    private ?array $file = null;

    /** @return array<string, array<string, mixed>> question code => entry */
    public function entries(): array
    {
        return array_filter($this->file(), fn ($key) => ! str_starts_with($key, '_'), ARRAY_FILTER_USE_KEY);
    }

    /** @return array<string, mixed>|null */
    public function for(string $code): ?array
    {
        return $this->entries()[$code] ?? null;
    }

    /** @return list<string> the bank links deliberately left out, and why */
    public function omitted(): array
    {
        return $this->file()['_omitted'] ?? [];
    }

    private function file(): array
    {
        if ($this->file === null) {
            $data = json_decode((string) file_get_contents(database_path('seeders/data/check_in_links.json')), true);
            if (! is_array($data)) {
                throw new RuntimeException('check_in_links.json is not valid JSON.');
            }
            $this->file = $data;
        }

        return $this->file;
    }
}

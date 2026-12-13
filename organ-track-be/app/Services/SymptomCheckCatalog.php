<?php

namespace App\Services;

/**
 * Loads the Symptom Check v2 catalog from `database/seeders/data/symptom_check_v2.json`
 * and filters areas, topics, and checks safely for the current user's gender.
 */
class SymptomCheckCatalog
{
    private ?array $raw = null;

    /** @return array<string, mixed> */
    public function raw(): array
    {
        if ($this->raw !== null) {
            return $this->raw;
        }

        $path = database_path('seeders/data/symptom_check_v2.json');
        $decoded = json_decode((string) file_get_contents($path), true);

        return $this->raw = is_array($decoded) ? $decoded : ['areas' => [], 'topics' => [], 'context_options' => []];
    }

    /**
     * Catalog payload for the frontend wizard, filtered to items matching `$gender` (`male` | `female` | `common`).
     *
     * @return array<string, mixed>
     */
    public function forGender(string $gender): array
    {
        $g = $this->normalizeGender($gender);
        $raw = $this->raw();

        $topics = [];
        $checksById = [];
        foreach ($raw['topics'] ?? [] as $topic) {
            if (! $this->matchesGender($topic['gender'] ?? 'common', $g)) {
                continue;
            }
            $emergency = array_values(array_filter(
                $topic['emergency_checks'] ?? [],
                fn (array $c) => $this->matchesGender($c['gender'] ?? 'common', $g)
            ));
            $urgent = array_values(array_filter(
                $topic['urgent_checks'] ?? [],
                fn (array $c) => $this->matchesGender($c['gender'] ?? 'common', $g)
            ));

            foreach ([...$emergency, ...$urgent] as $c) {
                $checksById[$c['id']] = $c + ['topic_id' => $topic['id']];
            }

            $topics[] = [
                'id' => $topic['id'],
                'area' => $topic['area'],
                'sensitive' => (bool) ($topic['sensitive'] ?? false),
                'opens_fever_watch' => (bool) ($topic['opens_fever_watch'] ?? false),
                'title_en' => $topic['title_en'],
                'title_mm' => $topic['title_mm'],
                'hint_en' => $topic['hint_en'],
                'hint_mm' => $topic['hint_mm'],
                'emergency_checks' => $emergency,
                'urgent_checks' => $urgent,
                'safety_notices' => $topic['safety_notices'] ?? [],
                'watch_for' => $topic['watch_for'] ?? [],
            ];
        }

        $areas = [];
        foreach ($raw['areas'] ?? [] as $area) {
            if (! $this->matchesGender($area['gender'] ?? 'common', $g)) {
                continue;
            }
            $quick = [];
            foreach ($area['quick_emergencies'] ?? [] as $checkId) {
                if (isset($checksById[$checkId])) {
                    $quick[] = $checksById[$checkId];
                }
            }
            $areas[] = [
                'id' => $area['id'],
                'sensitive' => (bool) ($area['sensitive'] ?? false),
                'label_en' => $area['label_en'],
                'label_mm' => $area['label_mm'],
                'hint_en' => $area['hint_en'],
                'hint_mm' => $area['hint_mm'],
                'quick_emergencies' => $quick,
            ];
        }

        return [
            'areas' => $areas,
            'topics' => $topics,
            'context_options' => $raw['context_options'] ?? [],
        ];
    }

    /** @return array<string, array<string, mixed>> */
    public function areasById(string $gender = 'common'): array
    {
        $map = [];
        foreach ($this->forGender($gender)['areas'] as $area) {
            $map[$area['id']] = $area;
        }

        return $map;
    }

    /** @return array<string, array<string, mixed>> */
    public function topicsById(string $gender = 'common'): array
    {
        $g = $this->normalizeGender($gender);
        $map = [];
        foreach ($this->raw()['topics'] ?? [] as $topic) {
            if ($g !== 'all' && ! $this->matchesGender($topic['gender'] ?? 'common', $g)) {
                continue;
            }
            $topic['emergency_checks'] = array_values(array_filter(
                $topic['emergency_checks'] ?? [],
                fn (array $c) => $g === 'all' || $this->matchesGender($c['gender'] ?? 'common', $g)
            ));
            $topic['urgent_checks'] = array_values(array_filter(
                $topic['urgent_checks'] ?? [],
                fn (array $c) => $g === 'all' || $this->matchesGender($c['gender'] ?? 'common', $g)
            ));
            $map[$topic['id']] = $topic;
        }

        return $map;
    }

    /**
     * Resolve any `SCV2#<CHECK_ID>` sign code back to EN/MM label & sensitivity for OpenSignService.
     *
     * @return array{id: string, option_no: int, level: string, en: string, mm: string, sensitive: bool}|null
     */
    public function findCheckBySignCode(string $signCode): ?array
    {
        if (! str_starts_with($signCode, 'SCV2#')) {
            return null;
        }
        $checkId = substr($signCode, 5);
        if ($checkId === '') {
            return null;
        }

        foreach ($this->raw()['topics'] ?? [] as $topic) {
            foreach ([...($topic['emergency_checks'] ?? []), ...($topic['urgent_checks'] ?? [])] as $check) {
                if (($check['id'] ?? null) === $checkId) {
                    return [
                        'id' => $check['id'],
                        'option_no' => (int) ($check['option_no'] ?? 900),
                        'level' => (string) ($check['level'] ?? 'urgent_today'),
                        'en' => (string) ($check['en'] ?? ''),
                        'mm' => (string) ($check['mm'] ?? ''),
                        'sensitive' => (bool) (($check['sensitive'] ?? false) || ($topic['sensitive'] ?? false)),
                    ];
                }
            }
        }

        return null;
    }

    /** @return array<string, list<string>> */
    public function contextIds(): array
    {
        $opts = $this->raw()['context_options'] ?? [];
        $out = [];
        foreach (['duration', 'severity', 'trend'] as $key) {
            $out[$key] = array_values(array_map(fn ($o) => (string) $o['id'], $opts[$key] ?? []));
        }

        return $out;
    }

    /** @return array<string, array<string, array{en: string, mm: string}>> */
    public function contextLabels(): array
    {
        $opts = $this->raw()['context_options'] ?? [];
        $out = [];
        foreach (['duration', 'severity', 'trend'] as $key) {
            $out[$key] = [];
            foreach ($opts[$key] ?? [] as $o) {
                $out[$key][$o['id']] = ['en' => $o['en'], 'mm' => $o['mm']];
            }
        }

        return $out;
    }

    private function normalizeGender(string $gender): string
    {
        $g = strtolower(trim($gender));

        return in_array($g, ['male', 'female', 'all'], true) ? $g : 'common';
    }

    private function matchesGender(string $itemGender, string $userGender): bool
    {
        if ($itemGender === 'common' || $userGender === 'all') {
            return true;
        }

        return $itemGender === $userGender;
    }
}

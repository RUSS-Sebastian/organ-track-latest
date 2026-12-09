<?php

namespace App\Services;

use App\Models\OpenSign;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * Keeps serious warning signs and a fever open, and decides what to ask again.
 * A serious sign closes only when the user says they saw a doctor; a fever is
 * watched until a few days after the user says it has gone (spec: open signs).
 */
class OpenSignService
{
    public const ANSWERS = ['still_there', 'went_away', 'saw_doctor'];

    /** @var Collection<int, QuestionOption>|null the weekly list's options by number */
    private ?Collection $sweepOptions = null;
    /** @var list<int>|null */
    private ?array $sweepPrivate = null;

    /**
     * Open signs from the warnings a submission returned.
     *
     * @param  list<array<string, mixed>>  $warnings
     */
    public function openFromWarnings(User $user, array $warnings, string $date): void
    {
        $config = config('check_in.open_signs');
        $sweepCode = config('check_in.sweep_code');
        $extraCodes = $config['serious_codes'] ?? [];

        foreach ($warnings as $warning) {
            $code = (string) ($warning['code'] ?? '');
            $number = (int) ($warning['option_no'] ?? 0);
            $serious = in_array($warning['level'] ?? '', $config['serious_levels'], true);

            if ($code === $sweepCode) {
                if ($number === $config['fever_option']) {
                    $this->openFever($user, $config['fever_code'], $date);
                } elseif ($serious) {
                    $this->openSerious($user, "{$sweepCode}#{$number}", $date);
                }
            } elseif ($code === 'SYMPTOM' && $serious && isset($warning['question_id'])) {
                $this->openSerious($user, 'SYMPTOM#'.(int) $warning['question_id'].'#'.$number, $date);
            } elseif ($serious && in_array($code, $extraCodes, true)) {
                $this->openSerious($user, "{$code}#{$number}", $date);
            }
        }
    }

    /**
     * When the user revises today's answers, close out any open signs that were only
     * created today if their triggering warning is no longer present in the new answers.
     *
     * @param  list<array<string, mixed>>  $warnings
     */
    public function reconcileSameDay(User $user, array $warnings, string $date): void
    {
        $config = config('check_in.open_signs');
        $sweepCode = config('check_in.sweep_code');
        $extraCodes = $config['serious_codes'] ?? [];
        $keepCodes = [];

        foreach ($warnings as $warning) {
            $code = (string) ($warning['code'] ?? '');
            $number = (int) ($warning['option_no'] ?? 0);
            $serious = in_array($warning['level'] ?? '', $config['serious_levels'], true);

            if ($code === $sweepCode && $number === $config['fever_option']) {
                $keepCodes[] = $config['fever_code'];
            } elseif ($code === $sweepCode && $serious) {
                $keepCodes[] = "{$sweepCode}#{$number}";
            } elseif ($serious && in_array($code, $extraCodes, true)) {
                $keepCodes[] = "{$code}#{$number}";
            }
        }

        OpenSign::open()
            ->where('user_id', $user->id)
            ->whereDate('opened_on', $date)
            ->where('sign_code', 'not like', 'SYMPTOM#%')
            ->when($keepCodes !== [], fn ($q) => $q->whereNotIn('sign_code', $keepCodes))
            ->delete();
    }

    /**
     * What to ask today. Read-only.
     *
     * @return array{fever: bool, signs: Collection<int, OpenSign>}
     */
    public function dueFor(User $user, CarbonImmutable $today): array
    {
        $config = config('check_in.open_signs');
        $day = $today->toDateString();

        $fever = false;
        $feverRow = $this->openRow($user, $config['fever_code']);
        if ($feverRow) {
            // Reading never closes a watch: a wrong device date must not end it. resolveExpired() does that on submit.
            if (! $this->windowOver($feverRow, $day)) {
                $fever = $feverRow->last_asked_on === null || $feverRow->last_asked_on->toDateString() < $day;
            }
        }

        $signs = OpenSign::where('user_id', $user->id)
            ->where('status', OpenSign::STATUS_ACTIVE)
            ->where(fn ($q) => $q->whereNull('last_asked_on')->orWhere('last_asked_on', '<', $day))
            ->orderBy('id')
            ->get();

        return ['fever' => $fever, 'signs' => $signs];
    }

    /** Closes a fever watch whose window after "it has gone" is over. Called on submit, with the server-checked date. */
    public function resolveExpired(User $user, string $date): void
    {
        $fever = $this->openRow($user, config('check_in.open_signs.fever_code'));
        if ($fever && $this->windowOver($fever, $date)) {
            $fever->update(['status' => OpenSign::STATUS_RESOLVED, 'resolved_on' => $date]);
        }
    }

    /**
     * Part A of the fever question moves the end date; answering either part counts as asked today.
     *
     * A serious answer (an emergency or urgent option, in either part) keeps the watch open: the end date is cleared.
     *
     * @param  array<string, list<int>>  $chosen  ParsedAnswers::$chosen
     * @param  list<array<string, mixed>>  $warnings  the submission's warnings
     */
    public function recordFeverAnswers(User $user, array $chosen, string $date, array $warnings = []): void
    {
        $config = config('check_in.open_signs');
        [$partA, $partB] = $config['fever_questions'];

        $a = $chosen[$partA] ?? [];
        $b = $chosen[$partB] ?? [];
        $fever = $this->openRow($user, $config['fever_code']);
        if (! $fever || ($a === [] && $b === [])) {
            return;
        }

        $changes = ['last_asked_on' => $date];
        if (in_array(3, $a, true)) {
            // "It has gone now": the watch runs a few more days from this date.
            $changes['fever_ended_on'] = $fever->fever_ended_on ?? $date;
        } elseif (array_intersect($a, [1, 2, 4]) !== []) {
            $changes['fever_ended_on'] = null;
        }
        $serious = collect($warnings)->contains(fn ($w) => in_array($w['code'] ?? null, $config['fever_questions'], true)
            && in_array($w['level'] ?? '', $config['serious_levels'], true));
        if ($serious) {
            $changes['fever_ended_on'] = null;
        }
        $fever->update($changes);
    }

    /**
     * The user's answers about signs that are still open. Anything that is not
     * the user's own open sign, or not a known answer, is ignored.
     *
     * @return list<array<string, mixed>> the warnings of signs the user says are still there
     */
    public function applyFollowUps(User $user, mixed $items, string $date): array
    {
        if (! is_array($items)) {
            return [];
        }

        $warnings = [];
        $seen = [];
        // At most 50 answers, and the first answer for a sign wins.
        foreach (array_slice($items, 0, 50) as $item) {
            $id = is_array($item) ? ($item['id'] ?? null) : null;
            $answer = is_array($item) ? ($item['answer'] ?? null) : null;
            if ((! is_int($id) && ! (is_string($id) && ctype_digit($id))) || ! in_array($answer, self::ANSWERS, true)) {
                continue;
            }

            if (isset($seen[(int) $id])) {
                continue;
            }
            $seen[(int) $id] = true;

            $sign = OpenSign::where('user_id', $user->id)->where('status', OpenSign::STATUS_ACTIVE)->find((int) $id);
            if (! $sign) {
                continue;
            }

            if ($answer === 'saw_doctor') {
                $sign->update(['status' => OpenSign::STATUS_CLINIC_SEEN, 'resolved_on' => $date]);

                continue;
            }

            $sign->update(['last_asked_on' => $date]);
            if ($answer === 'still_there' && ($option = $this->optionFor($sign)) && $option->warning_level) {
                $warnings[] = WarningFactory::make(config('check_in.sweep_code'), $option) + ['still_there' => true];
            }
        }

        return $warnings;
    }

    /** @return array{en: string, mm: ?string, sensitive: bool} */
    public function signText(OpenSign $sign): array
    {
        if ($symptom = SymptomRedFlagRules::signLabel((string) $sign->sign_code)) {
            return $symptom;
        }

        $option = $this->optionFor($sign);
        if ($option !== null) {
            $this->sweepPrivate ??= Question::where('code', config('check_in.sweep_code'))->value('config')['private'] ?? [];

            return [
                'en' => $option->option_text_en,
                'mm' => $option->option_text_mm ?? 'သင်ပြောခဲ့တဲ့ သတိပေး လက္ခဏာ',
                'sensitive' => in_array($option->option_no, $this->sweepPrivate, true),
            ];
        }

        if ($resolved = $this->nonSweepLabel((string) $sign->sign_code)) {
            return $resolved;
        }

        return [
            'en' => 'A warning sign you told us about',
            'mm' => 'သင်ပြောခဲ့တဲ့ သတိပေး လက္ခဏာ',
            'sensitive' => false,
        ];
    }

    private function windowOver(OpenSign $fever, string $date): bool
    {
        $ended = $fever->fever_ended_on;

        return $ended !== null && $ended->copy()->addDays(config('check_in.open_signs.fever_days_after'))->toDateString() < $date;
    }

    private function openRow(User $user, string $code): ?OpenSign
    {
        return OpenSign::open()->where('user_id', $user->id)->where('sign_code', $code)->first();
    }

    private function openFever(User $user, string $code, string $date): void
    {
        $existing = $this->openRow($user, $code);
        if ($existing) {
            $existing->update(['fever_ended_on' => null, 'last_asked_on' => $date]);

            return;
        }

        OpenSign::create([
            'user_id' => $user->id, 'sign_code' => $code, 'status' => OpenSign::STATUS_FEVER_WATCH,
            'opened_on' => $date, 'last_asked_on' => $date,
        ]);
    }

    private function openSerious(User $user, string $code, string $date): void
    {
        if ($this->openRow($user, $code)) {
            return;
        }

        OpenSign::create([
            'user_id' => $user->id, 'sign_code' => $code, 'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => $date, 'last_asked_on' => $date,
        ]);
    }

    private function optionFor(OpenSign $sign): ?QuestionOption
    {
        $sweepCode = config('check_in.sweep_code');
        if (! str_starts_with((string) $sign->sign_code, "{$sweepCode}#")) {
            return null;
        }
        $this->sweepOptions ??= QuestionOption::where('question_id', Question::where('code', $sweepCode)->value('id'))
            ->get()->keyBy('option_no');
        $number = substr(strrchr($sign->sign_code, '#') ?: '', 1);

        return ctype_digit($number) ? $this->sweepOptions->get((int) $number) : null;
    }

    /** @return array{en: string, mm: ?string, sensitive: bool}|null */
    private function nonSweepLabel(string $signCode): ?array
    {
        if (! preg_match('/^([A-Z0-9-]+)#(\d+)$/', $signCode, $m)) {
            return null;
        }
        [$code, $optNo] = [$m[1], (int) $m[2]];
        $q = Question::with('options')->where('code', $code)->first();
        if (! $q) {
            return null;
        }
        $opt = $q->options->firstWhere('option_no', $optNo);
        if ($opt) {
            return [
                'en' => $opt->option_text_en,
                'mm' => $opt->option_text_mm ?? $opt->option_text_en,
                'sensitive' => (bool) ($q->config['sensitive'] ?? false),
            ];
        }

        return [
            'en' => ($q->question_text_en ?: $code),
            'mm' => ($q->question_text_mm ?: $q->question_text_en ?: $code),
            'sensitive' => (bool) ($q->config['sensitive'] ?? false),
        ];
    }
}

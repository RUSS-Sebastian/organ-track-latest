<?php

namespace App\Http\Requests;

use App\Support\HealthProfileSchema;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

/**
 * One step of the health profile: {"data": {...}} for the section in the route.
 *
 * The allowed keys come from HealthProfileSchema::keys(); this class only adds
 * the allowed values and ranges. Unknown keys are rejected at every level and
 * `due_date` is never accepted (the service sets it from the pregnancy weeks).
 * Error messages name the field, never the value that was sent.
 */
class SaveHealthProfileSectionRequest extends FormRequest
{
    private const YES_NO = ['yes', 'no', 'not_sure'];

    public function authorize(): bool
    {
        // The routes are already behind auth:sanctum and scoped to the caller.
        return true;
    }

    public function rules(): array
    {
        $rules = ['data' => ['present', 'array']];

        foreach ($this->spec() as $key => $node) {
            $rules = array_merge($rules, $this->flatten("data.$key", $node));
        }

        return $rules;
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                $data = $this->input('data');
                if (! is_array($data)) {
                    return;
                }

                $this->rejectUnknownKeys($validator, 'data', $data, $this->spec());

                if ($this->route('section') === 'readings') {
                    $this->checkBloodPressureOrder($validator, $data);
                }
            },
        ];
    }

    /**
     * Section spec: a map of key => node. A node is a leaf (a list of rules)
     * or a nested map; a map with the single key "*" describes list elements.
     *
     * @return array<string, mixed>
     */
    private function spec(): array
    {
        $section = (string) $this->route('section');
        $keys = HealthProfileSchema::keys()[$section] ?? [];

        return match ($section) {
            'body' => $this->items($keys, [
                'birth_year' => ['integer:strict', 'min:1900', 'max:'.(now()->year - 18)],
                'height_cm' => ['numeric:strict', 'min:50', 'max:250'],
                'weight_kg' => ['numeric:strict', 'min:10', 'max:300'],
                'waist_cm' => ['numeric:strict', 'min:40', 'max:200'],
            ]),
            'conditions' => $this->items($keys, [
                'none_groups' => ['*' => ['string', 'in:'.implode(',', HealthProfileSchema::CONDITION_GROUPS)]],
                'diabetes' => $this->condition(['type' => $this->in(['type1', 'type2', 'not_sure'])]),
                'tuberculosis' => $this->condition(['when' => $this->in(['now', 'past'])]),
                'cancer' => $this->condition(['detail' => $this->text(), 'when' => $this->in(['now', 'past'])]),
                'other' => $this->condition(['detail' => $this->text()]),
            ], $this->condition()),
            'medicines' => $this->items($keys, [
                'none' => ['boolean'],
            ], [
                'status' => $this->in(['yes', 'not_sure']),
                'detail' => $this->text(),
            ]),
            'operations' => $this->items($keys, [
                'removed' => $this->items(HealthProfileSchema::REMOVABLE, [], $this->in(['yes', 'not_sure'])),
                'transplant' => ['status' => $this->in(self::YES_NO), 'detail' => $this->text()],
                'other' => ['status' => $this->in(self::YES_NO), 'detail' => $this->text()],
            ], $this->in(self::YES_NO)),
            'sex_health' => $this->items(array_values(array_diff($keys, ['due_date'])), [
                'pregnancy_weeks' => ['integer:strict', 'min:1', 'max:42'],
                'menopause_age' => ['integer:strict', 'min:20', 'max:70'],
                'periods' => $this->in(['regular', 'irregular', 'stopped', 'not_sure']),
                'prostate_cancer' => $this->in(['no', 'now', 'past', 'not_sure']),
                'night_urination' => $this->in(['0', '1', '2plus', 'not_sure']),
            ], $this->in(self::YES_NO)),
            'allergies' => $this->items($keys, [
                'none' => ['boolean'],
            ], [
                'status' => $this->in(['yes', 'not_sure']),
                'detail' => $this->text(),
                'reaction' => $this->in(['rash', 'swelling', 'not_sure']),
            ]),
            'lifestyle' => $this->items($keys, [
                'smoking' => $this->habit('per_day'),
                'betel' => $this->habit('per_day'),
                'alcohol' => $this->habit('days_per_week', ['integer:strict', 'min:0', 'max:7']),
                'work' => $this->in(['sitting', 'standing', 'heavy', 'not_sure']),
                'exercise_limit' => $this->in(['none', 'some', 'help_walking', 'not_sure']),
            ], $this->in(self::YES_NO)),
            'family' => $this->items($keys, [
                'cancer' => ['status' => $this->in(self::YES_NO), 'detail' => $this->text()],
            ], $this->in(self::YES_NO)),
            'readings' => $this->items($keys, [
                'bp' => [
                    'systolic' => ['integer:strict', 'min:60', 'max:260'],
                    'diastolic' => ['integer:strict', 'min:30', 'max:160'],
                    'date' => $this->pastDate(),
                ],
                'sugar' => [
                    'fasting_mg_dl' => ['numeric:strict', 'min:20', 'max:900'],
                    'hba1c' => ['numeric:strict', 'min:3', 'max:20'],
                    'date' => $this->pastDate(),
                ],
                'cholesterol' => [
                    'total_mg_dl' => ['numeric:strict', 'min:50', 'max:1000'],
                    'date' => $this->pastDate(),
                ],
            ]),
            default => [],
        };
    }

    /**
     * Every key in $keys gets its override, or $default when it has none.
     *
     * @param  list<string>  $keys
     * @param  array<string, mixed>  $overrides
     * @param  array<string, mixed>|null  $default
     * @return array<string, mixed>
     */
    private function items(array $keys, array $overrides, ?array $default = null): array
    {
        $items = [];
        foreach ($keys as $key) {
            $items[$key] = $overrides[$key] ?? $default;
        }

        return $items;
    }

    /** A condition: {status, treated?} plus extras. */
    private function condition(array $extras = []): array
    {
        return array_merge([
            'status' => $this->in(self::YES_NO),
            'treated' => $this->in(self::YES_NO),
        ], $extras);
    }

    /** Smoking, betel, alcohol: {status, quit_year?, <amount key>?}. */
    private function habit(string $amountKey, array $amountRules = ['integer:strict', 'min:0', 'max:100']): array
    {
        return [
            'status' => $this->in(['never', 'former', 'current', 'not_sure']),
            'quit_year' => ['integer:strict', 'min:1900', 'max:'.now()->year],
            $amountKey => $amountRules,
        ];
    }

    private function in(array $values): array
    {
        return ['string', 'in:'.implode(',', $values)];
    }

    private function text(): array
    {
        return ['string', 'max:'.HealthProfileSchema::TEXT_MAX];
    }

    private function pastDate(): array
    {
        return ['date_format:Y-m-d', 'before_or_equal:tomorrow'];
    }

    /**
     * Turn a spec node into Laravel rules keyed by dotted path.
     *
     * @return array<string, array>
     */
    private function flatten(string $path, array $node): array
    {
        if (array_is_list($node)) {
            return [$path => $node];
        }

        $rules = [$path => ['array']];
        foreach ($node as $key => $child) {
            $rules = array_merge($rules, $this->flatten("$path.$key", $child));
        }

        return $rules;
    }

    private function rejectUnknownKeys(Validator $validator, string $path, array $value, array $spec): void
    {
        if (array_is_list($spec) && $spec !== []) {
            return; // A leaf: its own rules decide.
        }

        if (array_key_exists('*', $spec)) {
            return; // A list of values: checked by the "*" rules.
        }

        foreach ($value as $key => $child) {
            $childPath = "$path.$key";

            if (! array_key_exists($key, $spec)) {
                $validator->errors()->add($childPath, "The $childPath field is not allowed.");

                continue;
            }

            if (is_array($child) && is_array($spec[$key])) {
                $this->rejectUnknownKeys($validator, $childPath, $child, $spec[$key]);
            }
        }
    }

    /** Diastolic must be lower than systolic, but only when both are given. */
    private function checkBloodPressureOrder(Validator $validator, array $data): void
    {
        $bp = $data['bp'] ?? null;
        if (! is_array($bp)) {
            return;
        }

        $systolic = $bp['systolic'] ?? null;
        $diastolic = $bp['diastolic'] ?? null;

        if (is_int($systolic) && is_int($diastolic) && $diastolic >= $systolic) {
            $validator->errors()->add('data.bp.diastolic', 'The data.bp.diastolic field must be lower than the systolic value.');
        }
    }
}

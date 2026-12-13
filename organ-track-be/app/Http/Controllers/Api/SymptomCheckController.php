<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSymptomCheckRequest;
use App\Models\OpenSign;
use App\Models\SymptomCheck;
use App\Services\OpenSignService;
use App\Services\SymptomCheckCatalog;
use App\Services\SymptomGuidanceService;
use App\Services\SymptomTriageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class SymptomCheckController extends Controller
{
    public function __construct(
        private SymptomCheckCatalog $catalog,
        private SymptomTriageService $triage,
        private SymptomGuidanceService $guidanceService,
        private OpenSignService $openSigns,
    ) {}

    public function catalog(Request $request): JsonResponse
    {
        $gender = (string) ($request->user()?->gender ?? 'common');

        return response()->json($this->catalog->forGender($gender));
    }

    public function index(Request $request): JsonResponse
    {
        $perPage = max(1, min(30, (int) $request->integer('perPage', 10)));

        $paginator = SymptomCheck::where('user_id', Auth::id())
            ->orderByDesc('checked_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        $data = $paginator->getCollection()->map(fn (SymptomCheck $check) => [
            'id' => $check->id,
            'status' => $check->status,
            'urgency_level' => $check->urgency_level,
            'ai_status' => $check->ai_status,
            'sensitive' => (bool) $check->sensitive,
            'title_en' => $check->title_en,
            'title_mm' => $check->title_mm,
            'primary_areas' => $check->primary_areas ?? [],
            'topic_ids' => $check->answers_snapshot['topic_ids'] ?? [],
            'checked_date' => $check->checked_date?->toDateString(),
            'checked_at' => $check->checked_at?->toIso8601String(),
            'saw_doctor_at' => $check->saw_doctor_at?->toIso8601String(),
        ])->values()->all();

        return response()->json([
            'data' => $data,
            'pagination' => [
                'currentPage' => $paginator->currentPage(),
                'perPage' => $paginator->perPage(),
                'totalPages' => $paginator->lastPage(),
                'totalItems' => $paginator->total(),
            ],
        ]);
    }

    public function store(StoreSymptomCheckRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();
        $checkedDate = (string) ($validated['checked_date'] ?? now()->toDateString());
        $evaluated = $this->triage->evaluate($user, $validated, $checkedDate);

        if ($evaluated['answers_snapshot']['topic_ids'] === [] && $evaluated['triage_result']['triggered_check_ids'] === []) {
            return response()->json(['message' => 'No matching symptom options were selected.'], 422);
        }

        $check = DB::transaction(function () use ($user, $checkedDate, $evaluated) {
            $check = SymptomCheck::create([
                'user_id' => $user->id,
                'status' => SymptomCheck::STATUS_ACTIVE,
                'urgency_level' => $evaluated['urgency_level'],
                'ai_status' => SymptomCheck::AI_PENDING,
                'sensitive' => $evaluated['sensitive'],
                'title_en' => $evaluated['title_en'],
                'title_mm' => $evaluated['title_mm'],
                'primary_areas' => $evaluated['primary_areas'],
                'checked_date' => $checkedDate,
                'checked_at' => now(),
                'answers_snapshot' => $evaluated['answers_snapshot'],
                'triage_result' => $evaluated['triage_result'],
                'ai_guidance' => null,
                'open_sign_ids' => [],
            ]);

            $openSignIds = $this->openSigns->openFromSymptomCheck(
                $user,
                $check,
                $evaluated['triage_result'],
                $checkedDate,
            );

            if ($openSignIds !== []) {
                $check->update(['open_sign_ids' => $openSignIds]);
            }

            return $check;
        });

        return response()->json($this->formatCheck($check), 201);
    }

    public function show(int $symptomCheck): JsonResponse
    {
        $check = $this->ownedCheck($symptomCheck);

        return response()->json($this->formatCheck($check));
    }

    public function guidance(Request $request, int $symptomCheck): JsonResponse
    {
        if (function_exists('set_time_limit')) {
            @set_time_limit(120);
        }
        $check = $this->ownedCheck($symptomCheck);
        $data = $request->validate([
            'lang' => ['nullable', 'string', Rule::in(['en', 'mm', 'Eng', 'Bur'])],
        ]);
        $user = $request->user();
        $lang = $data['lang'] ?? ($user->language_preference === 'Bur' ? 'mm' : 'en');
        $normalizedLang = strtolower($lang) === 'mm' || strtolower($lang) === 'bur' ? 'mm' : 'en';

        $result = $this->guidanceService->generate($check, $user, $normalizedLang);
        $check->refresh();

        if ($result === null) {
            return response()->json([
                'ai_status' => $check->ai_status,
                'lang' => $normalizedLang,
                'guidance' => null,
                'ai_guidance' => $check->ai_guidance ?? (object) [],
            ], 503);
        }

        return response()->json([
            'ai_status' => $check->ai_status,
            'lang' => $normalizedLang,
            'guidance' => $result,
            'ai_guidance' => $check->ai_guidance ?? (object) [],
        ]);
    }

    public function translate(Request $request, int $symptomCheck): JsonResponse
    {
        if (function_exists('set_time_limit')) {
            @set_time_limit(120);
        }
        $check = $this->ownedCheck($symptomCheck);
        $data = $request->validate([
            'target_lang' => ['required', 'string', Rule::in(['en', 'mm'])],
        ]);

        $translated = $this->guidanceService->translate($check, $data['target_lang']);
        $check->refresh();

        if ($translated === null) {
            return response()->json(['message' => 'Translation unavailable right now. Please try again.'], 503);
        }

        return response()->json([
            'ai_status' => $check->ai_status,
            'lang' => $data['target_lang'],
            'guidance' => $translated,
            'ai_guidance' => $check->ai_guidance ?? (object) [],
        ]);
    }

    public function sawDoctor(Request $request, int $symptomCheck): JsonResponse
    {
        $check = $this->ownedCheck($symptomCheck);
        $data = $request->validate([
            'resolved_date' => ['nullable', 'date_format:Y-m-d'],
        ]);
        $date = (string) ($data['resolved_date'] ?? now()->toDateString());

        DB::transaction(function () use ($request, $check, $date) {
            $check->update([
                'status' => SymptomCheck::STATUS_RESOLVED,
                'saw_doctor_at' => now(),
            ]);
            $this->openSigns->markSymptomCheckSeenByDoctor($request->user(), $check, $date);
        });

        return response()->json($this->formatCheck($check->fresh()));
    }

    public function update(Request $request, int $symptomCheck): JsonResponse
    {
        $check = $this->ownedCheck($symptomCheck);
        $data = $request->validate([
            'title' => ['required', 'string', 'min:1', 'max:120'],
        ]);
        $title = trim($data['title']);

        $check->update([
            'title_en' => $title,
            'title_mm' => $title,
        ]);

        return response()->json($this->formatCheck($check->fresh()));
    }

    public function destroy(int $symptomCheck): JsonResponse
    {
        $check = $this->ownedCheck($symptomCheck);

        DB::transaction(function () use ($check) {
            // Leave unrelated signs untouched; unlink open signs tied to this check.
            OpenSign::where('symptom_check_id', $check->id)->update(['symptom_check_id' => null]);
            $check->delete();
        });

        return response()->json(['message' => 'Symptom check deleted successfully']);
    }

    private function ownedCheck(int $id): SymptomCheck
    {
        $check = SymptomCheck::where('user_id', Auth::id())->find($id);
        abort_if($check === null, 404, 'Symptom check not found.');

        return $check;
    }

    /** @return array<string, mixed> */
    private function formatCheck(SymptomCheck $check): array
    {
        $answers = is_array($check->answers_snapshot) ? $check->answers_snapshot : [];
        $areasById = $this->catalog->areasById('all');
        $topicsById = $this->catalog->topicsById('all');
        $contextLabels = $this->catalog->contextLabels();

        $checksById = [];
        foreach ($topicsById as $topic) {
            foreach ([...($topic['emergency_checks'] ?? []), ...($topic['urgent_checks'] ?? [])] as $c) {
                $checksById[$c['id']] = $c;
            }
        }

        $areaLabels = array_map(fn ($id) => [
            'id' => $id,
            'en' => $areasById[$id]['label_en'] ?? $id,
            'mm' => $areasById[$id]['label_mm'] ?? $id,
            'sensitive' => (bool) ($areasById[$id]['sensitive'] ?? false),
        ], $answers['area_ids'] ?? []);

        $topicLabels = array_map(fn ($id) => [
            'id' => $id,
            'en' => $topicsById[$id]['title_en'] ?? $id,
            'mm' => $topicsById[$id]['title_mm'] ?? $id,
            'sensitive' => (bool) ($topicsById[$id]['sensitive'] ?? false),
        ], $answers['topic_ids'] ?? []);

        $emergencyLabels = array_map(fn ($id) => [
            'id' => $id,
            'en' => $checksById[$id]['en'] ?? $id,
            'mm' => $checksById[$id]['mm'] ?? $id,
            'sensitive' => (bool) ($checksById[$id]['sensitive'] ?? false),
        ], $answers['emergency_check_ids'] ?? []);

        $urgentLabels = array_map(fn ($id) => [
            'id' => $id,
            'en' => $checksById[$id]['en'] ?? $id,
            'mm' => $checksById[$id]['mm'] ?? $id,
            'sensitive' => (bool) ($checksById[$id]['sensitive'] ?? false),
        ], $answers['urgent_check_ids'] ?? []);

        $contextDisplay = [];
        foreach (['duration', 'severity', 'trend'] as $k) {
            $val = $answers[$k] ?? null;
            $contextDisplay[$k] = is_string($val) && isset($contextLabels[$k][$val])
                ? ['id' => $val, ...$contextLabels[$k][$val]]
                : null;
        }

        $activeOpenSignCount = OpenSign::open()
            ->where('user_id', $check->user_id)
            ->where('symptom_check_id', $check->id)
            ->count();

        return [
            'id' => $check->id,
            'status' => $check->status,
            'urgency_level' => $check->urgency_level,
            'ai_status' => $check->ai_status,
            'sensitive' => (bool) $check->sensitive,
            'title_en' => $check->title_en,
            'title_mm' => $check->title_mm,
            'primary_areas' => $check->primary_areas ?? [],
            'checked_date' => $check->checked_date?->toDateString(),
            'checked_at' => $check->checked_at?->toIso8601String(),
            'saw_doctor_at' => $check->saw_doctor_at?->toIso8601String(),
            'active_open_signs_count' => $activeOpenSignCount,
            'triage_result' => $check->triage_result,
            'ai_guidance' => $check->ai_guidance ?? (object) [],
            'answers' => [
                'areas' => $areaLabels,
                'topics' => $topicLabels,
                'emergency_checks' => $emergencyLabels,
                'urgent_checks' => $urgentLabels,
                'emergency_not_sure' => (bool) ($answers['emergency_not_sure'] ?? false),
                'urgent_not_sure' => (bool) ($answers['urgent_not_sure'] ?? false),
                'emergency_short_circuit' => (bool) ($answers['emergency_short_circuit'] ?? false),
                'context' => $contextDisplay,
            ],
        ];
    }
}

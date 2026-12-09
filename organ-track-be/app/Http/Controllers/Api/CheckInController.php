<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CheckInCardResource;
use App\Http\Resources\OpenSignResource;
use App\Exceptions\InvalidAnswer;
use App\Models\HealthReport;
use App\Services\CheckInAnswerParser;
use App\Services\CheckInScheduleService;
use App\Services\NumericWarningService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CheckInController extends Controller
{
    /**
     * Today's check-in cards for the signed-in user. `today` is the date on
     * the user's device (YYYY-MM-DD), like /daily-check.
     */
    public function today(Request $request, CheckInScheduleService $schedule)
    {
        $validator = Validator::make($request->query(), ['today' => ['required', 'date_format:Y-m-d']]);
        if ($validator->fails()) {
            return response()->json(['message' => 'A valid "today" date (YYYY-MM-DD) is required'], 400);
        }

        $user = $request->user();
        $today = CarbonImmutable::createFromFormat('Y-m-d', $request->query('today'))->startOfDay();

        $plan = $schedule->planFor($user, $today);

        // One report a day: once it exists there is nothing left to ask unless explicitly editing (?edit=1).
        $report = HealthReport::where('user_id', $user->id)
            ->where('report_date', $today->toDateString())
            ->first();

        $editing = $report !== null && $request->boolean('edit');
        $saved = $editing ? $schedule->savedForEdit($user, $today, $plan) : null;

        $signFollowUps = $plan->followUpCards->filter(fn ($q) => str_starts_with((string) $q->code, 'SIGN-'))->values();
        $questions = $editing
            ? $saved['questions']
            : ($report ? collect() : $plan->questions);
        $followUpCards = $editing
            ? $saved['follow_up_cards']
            : ($report ? $signFollowUps : $plan->followUpCards);

        return response()->json([
            'date' => $today->toDateString(),
            'already_submitted' => $report !== null,
            'editing' => $editing,
            'health_report_id' => $report?->id,
            'report_status' => $report?->status,
            'sweep_due' => $editing ? isset($saved['entries'][(string) $plan->sweep->id]) : $plan->sweepDue,
            'pregnant' => $plan->pregnant,
            'follow_ups' => $report ? [] : OpenSignResource::collection($plan->signFollowUps)->resolve($request),
            'sweep' => CheckInCardResource::make($plan->sweep)->resolve($request),
            'questions' => $questions->map(fn ($q) => CheckInCardResource::make($q)->resolve($request))->values(),
            'follow_up_cards' => $followUpCards->map(fn ($q) => CheckInCardResource::make($q)->resolve($request))->values(),
            'saved_entries' => $editing ? (object) $saved['entries'] : (object) [],
            'context' => $editing ? $plan->context : ($report ? ['pregnant' => $plan->pregnant] : $plan->context),
        ]);
    }

    /**
     * The warnings for ticked warning signs, without saving anything. The
     * "already done today" screen uses it so the signs stay reachable all day.
     */
    public function warnings(Request $request, CheckInAnswerParser $parser, NumericWarningService $numericWarnings)
    {
        $data = $request->validate([
            'answers' => ['required', 'array', 'min:1'],
            'answers.*.question_id' => ['required', 'integer'],
            'answers.*.option_ids' => ['nullable'],
            'answers.*.value' => ['nullable'],
            'answers.*.rows' => ['nullable', 'array'],
            'answers.*.items' => ['nullable', 'array'],
            'answers.*.status' => ['nullable', 'string'],
        ]);

        $user = $request->user();
        $now = now()->toDateTimeString();
        try {
            $parsed = $parser->parse($data['answers'], (string) $user->gender, $user->id, $now);
        } catch (InvalidAnswer $e) {
            return response()->json(['code' => 'invalid_answer', 'question_id' => $e->questionId], 422);
        }

        $numeric = $numericWarnings->evaluate($user, $parsed->rows, substr($now, 0, 10));

        return response()->json(['warnings' => \App\Services\WarningFactory::sort(array_merge($parsed->warnings, $numeric))]);
    }
}

<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One check-in card. Warning levels and the bank's "meaning" notes stay on the
 * server: the client only learns a level from the submit response.
 *
 * @mixin \App\Models\Question
 */
class CheckInCardResource extends JsonResource
{
    public static $wrap = null;

    public function toArray(Request $request): array
    {
        $config = $this->config ?? [];
        $areas = $config['option_areas'] ?? [];

        return [
            'id' => $this->id,
            'code' => $this->code,
            'type' => $this->question_type,
            'text_en' => $this->question_text_en,
            'text_mm' => $this->question_text_mm,
            'sensitive' => (bool) ($config['sensitive'] ?? false),
            'skippable' => (bool) ($config['skippable'] ?? false),
            'number' => $config['number'] ?? null,
            'exclusive' => $config['exclusive'] ?? [],
            'private' => $config['private'] ?? [],
            // A number card has no choices (the bank's follow-up options belong to other cards).
            'options' => $this->question_type === 'number' ? collect() : $this->options->map(fn ($option) => [
                'id' => $option->id,
                'option_no' => $option->option_no,
                'text_en' => $option->option_text_en,
                'text_mm' => $option->option_text_mm,
                'area' => $areas[(string) $option->option_no] ?? null,
            ])->values(),
        ];
    }
}

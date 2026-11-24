<?php

namespace App\Http\Resources;

use App\Models\HealthProfile;
use App\Support\HealthProfileSchema;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The caller's health profile; an empty one when none is saved yet.
 *
 * @property-read HealthProfile|null $resource
 */
class HealthProfileResource extends JsonResource
{
    // Return the object itself, not {"data": {...}}.
    public static $wrap = null;

    /**
     * @param  list<string>  $removedOrgans
     */
    public function __construct(?HealthProfile $profile, private ?string $reminder, private array $removedOrgans)
    {
        parent::__construct($profile);
    }

    /** A first save creates the row, but every endpoint answers 200 (not the resource default 201). */
    public function withResponse(Request $request, JsonResponse $response): void
    {
        $response->setStatusCode(200);
    }

    public function toArray(Request $request): array
    {
        $profile = $this->resource;

        // Empty maps must stay JSON objects, not become [].
        $sections = array_map(fn ($data) => $data === [] ? (object) [] : $data, $profile?->sections ?? []);
        $dates = $profile?->section_dates ?? [];
        $completed = count(array_intersect_key($dates, array_flip(HealthProfileSchema::SECTIONS)));

        return [
            'consent' => (bool) ($profile?->consent),
            'sections' => (object) $sections,
            'section_dates' => (object) $dates,
            'completed_sections' => $completed,
            'reminder' => $this->reminder,
            'removed_organs' => $this->removedOrgans,
        ];
    }
}

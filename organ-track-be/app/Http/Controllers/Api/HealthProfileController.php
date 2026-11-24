<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveHealthProfileSectionRequest;
use App\Http\Resources\HealthProfileResource;
use App\Models\HealthProfile;
use App\Models\User;
use App\Services\HealthProfileService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * The caller's optional health profile. There is no id in any route: every
 * action works on the profile of the signed-in user.
 */
class HealthProfileController extends Controller
{
    public function __construct(private HealthProfileService $profiles)
    {
    }

    public function show(): HealthProfileResource
    {
        $user = $this->user();

        return $this->respond($user, $this->profiles->get($user));
    }

    public function saveSection(SaveHealthProfileSectionRequest $request, string $section): HealthProfileResource
    {
        $user = $this->user();
        $profile = $this->profiles->saveSection($user, $section, $request->validated('data'), now());

        return $this->respond($user, $profile);
    }

    public function setConsent(Request $request): HealthProfileResource
    {
        $validated = $request->validate(['consent' => ['required', 'boolean']]);
        $user = $this->user();

        return $this->respond($user, $this->profiles->setConsent($user, (bool) $validated['consent']));
    }

    public function clear(): HealthProfileResource
    {
        $user = $this->user();
        $this->profiles->clear($user);

        return $this->respond($user, null);
    }

    public function dismissReminder(): HealthProfileResource
    {
        $user = $this->user();
        $this->profiles->dismissReminder($user, now());

        return $this->respond($user, $this->profiles->get($user));
    }

    private function user(): User
    {
        return User::findOrFail(Auth::id());
    }

    private function respond(User $user, ?HealthProfile $profile): HealthProfileResource
    {
        return new HealthProfileResource(
            $profile,
            $this->profiles->reminderFor($profile, now()),
            $this->profiles->removedScoredOrgans($profile, (string) $user->gender),
        );
    }
}

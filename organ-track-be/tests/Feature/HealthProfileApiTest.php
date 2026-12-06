<?php

namespace Tests\Feature;

use App\Models\HealthProfile;
use App\Models\HealthReport;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Facades\Event;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HealthProfileApiTest extends TestCase
{
    use RefreshDatabase;

    private function signIn(array $attributes = []): User
    {
        $user = User::factory()->create($attributes);
        Sanctum::actingAs($user);

        return $user;
    }

    private function putSection(string $section, array $data)
    {
        return $this->putJson("/api/health-profile/sections/{$section}", ['data' => $data]);
    }

    private function report(User $user, string $date, array $snapshot): HealthReport
    {
        $report = HealthReport::create(['user_id' => $user->id, 'report_date' => $date]);
        $report->profile_snapshot = $snapshot;
        $report->save();

        return $report;
    }

    private function emptyProfileJson(): array
    {
        return [
            'consent' => false,
            'sections' => [],
            'section_dates' => [],
            'completed_sections' => 0,
            'reminder' => 'start',
            'removed_organs' => [],
        ];
    }

    public function test_get_without_profile_returns_empty_and_start_reminder(): void
    {
        $this->signIn();

        $this->getJson('/api/health-profile')
            ->assertOk()
            ->assertExactJson($this->emptyProfileJson())
            ->assertSee('"sections":{},"section_dates":{}', false); // objects, not []
        $this->assertSame(0, HealthProfile::count());
    }

    public function test_requires_authentication(): void
    {
        $this->getJson('/api/health-profile')->assertUnauthorized();
        $this->putJson('/api/health-profile/consent', ['consent' => true])->assertUnauthorized();
        $this->deleteJson('/api/health-profile')->assertUnauthorized();
    }

    public function test_save_section_stores_data_and_date(): void
    {
        $this->travelTo('2026-11-23 10:00:00');
        $this->signIn();

        $this->putSection('body', ['birth_year' => 1968, 'height_cm' => 165])
            ->assertOk()
            ->assertJsonPath('sections.body.birth_year', 1968)
            ->assertJsonPath('completed_sections', 1);

        $this->getJson('/api/health-profile')
            ->assertOk()
            ->assertJsonPath('sections.body.birth_year', 1968)
            ->assertJsonPath('sections.body.height_cm', 165)
            ->assertJsonPath('section_dates.body', '2026-11-23')
            ->assertJsonPath('consent', false)
            ->assertJsonPath('completed_sections', 1);
    }

    public function test_birth_year_exactly_18_years_ago_is_accepted(): void
    {
        $this->signIn();

        $this->putSection('body', ['birth_year' => (int) now()->year - 18])->assertOk();
    }

    public function test_saving_a_section_replaces_it_and_keeps_other_sections(): void
    {
        $this->signIn();
        $this->putSection('body', ['birth_year' => 1968, 'height_cm' => 165])->assertOk();
        $this->putSection('family', ['diabetes' => 'yes'])->assertOk();

        $this->putSection('body', ['weight_kg' => 60])
            ->assertOk()
            ->assertJsonPath('sections.body', ['weight_kg' => 60])
            ->assertJsonPath('sections.family.diabetes', 'yes')
            ->assertJsonPath('completed_sections', 2);
    }

    public function test_not_sure_is_accepted(): void
    {
        $this->signIn();

        $this->putSection('conditions', ['diabetes' => ['status' => 'not_sure', 'type' => 'not_sure', 'treated' => 'not_sure']])
            ->assertOk()
            ->assertJsonPath('sections.conditions.diabetes.status', 'not_sure');
    }

    public function test_a_full_section_with_nested_items_is_accepted(): void
    {
        $this->signIn();

        $this->putSection('conditions', [
            'high_bp' => ['status' => 'yes', 'treated' => 'yes'],
            'cancer' => ['status' => 'yes', 'detail' => 'Skin', 'when' => 'past'],
            'tuberculosis' => ['status' => 'yes', 'when' => 'now'],
            'none_groups' => ['lungs', 'skin'],
        ])->assertOk();

        $this->putSection('operations', [
            'removed' => ['gallbladder' => 'yes', 'appendix' => 'not_sure'],
            'stent_bypass' => 'no',
            'transplant' => ['status' => 'no'],
            'hospital_12m' => 'not_sure',
        ])->assertOk();

        $this->putSection('lifestyle', [
            'smoking' => ['status' => 'former', 'quit_year' => 2010, 'per_day' => 10],
            'alcohol' => ['status' => 'current', 'days_per_week' => 3],
            'work' => 'sitting',
        ])->assertOk();

        $this->putSection('medicines', ['insulin' => ['status' => 'yes', 'detail' => 'daily'], 'none' => false])->assertOk();
        $this->putSection('allergies', ['penicillin' => ['status' => 'yes', 'reaction' => 'rash']])->assertOk();
        $this->putSection('family', ['cancer' => ['status' => 'yes', 'detail' => 'Breast'], 'kidney' => 'no'])->assertOk();
        $this->putSection('readings', [
            'bp' => ['systolic' => 130, 'diastolic' => 85, 'date' => '2026-11-01'],
            'sugar' => ['fasting_mg_dl' => 95, 'hba1c' => 5.6, 'date' => '2026-11-01'],
            'cholesterol' => ['total_mg_dl' => 180],
        ])->assertOk();
    }

    public function test_unknown_section_and_unknown_keys_are_rejected(): void
    {
        $this->signIn();

        $this->putSection('blood_group', ['x' => 1])->assertNotFound();
        $this->putSection('body', ['blood_group' => 'A'])->assertStatus(422);
        $this->putSection('conditions', ['high_bp' => ['status' => 'yes', 'blood_group' => 'A']])->assertStatus(422);
        $this->putSection('conditions', ['made_up' => ['status' => 'yes']])->assertStatus(422);
        $this->putSection('conditions', ['high_bp' => ['status' => 'maybe']])->assertStatus(422);
        $this->putSection('conditions', ['none_groups' => ['unknown_group']])->assertStatus(422);
        $this->putSection('operations', ['removed' => ['heart' => 'yes']])->assertStatus(422);
        $this->putSection('lifestyle', ['alcohol' => ['status' => 'current', 'per_day' => 2]])->assertStatus(422);
        $this->putSection('body', ['height_cm' => 170, 'extra' => 1])->assertStatus(422);
        $this->putJson('/api/health-profile/sections/body', [])->assertStatus(422);
        $this->putJson('/api/health-profile/sections/body', ['data' => 'text'])->assertStatus(422);
        $this->assertSame(0, HealthProfile::count());
    }

    public function test_due_date_cannot_be_set_by_the_client(): void
    {
        $this->signIn(['gender' => 'female']);

        $this->putSection('sex_health', ['pregnant' => 'yes', 'due_date' => '2027-01-01'])->assertStatus(422);
    }

    /**
     * @dataProvider impossibleValues
     */
    public function test_impossible_values_are_rejected(string $section, array $data): void
    {
        $this->signIn();

        $this->putSection($section, $data)->assertStatus(422);
    }

    public static function impossibleValues(): array
    {
        $bp = fn (array $v) => ['readings', ['bp' => $v]];
        $sugar = fn (array $v) => ['readings', ['sugar' => $v]];

        return [
            'systolic 59' => $bp(['systolic' => 59]),
            'systolic 261' => $bp(['systolic' => 261]),
            'diastolic 29' => $bp(['diastolic' => 29]),
            'diastolic 161' => $bp(['diastolic' => 161]),
            'diastolic equals systolic' => $bp(['systolic' => 120, 'diastolic' => 120]),
            'diastolic above systolic' => $bp(['systolic' => 100, 'diastolic' => 110]),
            'fasting sugar 19' => $sugar(['fasting_mg_dl' => 19]),
            'fasting sugar 901' => $sugar(['fasting_mg_dl' => 901]),
            'hba1c 2.9' => $sugar(['hba1c' => 2.9]),
            'hba1c 20.1' => $sugar(['hba1c' => 20.1]),
            'cholesterol 49' => ['readings', ['cholesterol' => ['total_mg_dl' => 49]]],
            'cholesterol 1001' => ['readings', ['cholesterol' => ['total_mg_dl' => 1001]]],
            'reading date in the future' => $bp(['systolic' => 120, 'date' => date('Y-m-d', strtotime('+2 days'))]),
            'reading date not a date' => $bp(['systolic' => 120, 'date' => 'yesterday']),
            'height 49' => ['body', ['height_cm' => 49]],
            'height 251' => ['body', ['height_cm' => 251]],
            'weight 9' => ['body', ['weight_kg' => 9]],
            'weight 301' => ['body', ['weight_kg' => 301]],
            'waist 39' => ['body', ['waist_cm' => 39]],
            'waist 201' => ['body', ['waist_cm' => 201]],
            'birth year 1899' => ['body', ['birth_year' => 1899]],
            'birth year next year' => ['body', ['birth_year' => (int) date('Y') + 1]],
            'birth year under 18' => ['body', ['birth_year' => (int) date('Y') - 17]],
            'pregnancy weeks 0' => ['sex_health', ['pregnancy_weeks' => 0]],
            'pregnancy weeks 43' => ['sex_health', ['pregnancy_weeks' => 43]],
            'menopause age 19' => ['sex_health', ['menopause_age' => 19]],
            'menopause age 71' => ['sex_health', ['menopause_age' => 71]],
            'alcohol days 8' => ['lifestyle', ['alcohol' => ['status' => 'current', 'days_per_week' => 8]]],
            'text of 121 characters' => ['conditions', ['other' => ['status' => 'yes', 'detail' => str_repeat('a', 121)]]],
            'text is not a string' => ['conditions', ['other' => ['status' => 'yes', 'detail' => ['a']]]],
        ];
    }

    public function test_boundary_values_are_accepted(): void
    {
        $this->signIn();

        $this->putSection('readings', [
            'bp' => ['systolic' => 260, 'diastolic' => 30],
            'sugar' => ['fasting_mg_dl' => 20, 'hba1c' => 20],
            'cholesterol' => ['total_mg_dl' => 1000],
        ])->assertOk();
        $this->putSection('readings', ['bp' => ['systolic' => 60, 'diastolic' => 59]])->assertOk();
        $this->putSection('body', ['height_cm' => 250, 'weight_kg' => 10, 'waist_cm' => 40, 'birth_year' => 1900])->assertOk();
        $this->putSection('body', ['height_cm' => 50, 'weight_kg' => 300, 'waist_cm' => 200, 'birth_year' => (int) now()->year - 18])->assertOk();
        $this->putSection('conditions', ['other' => ['status' => 'yes', 'detail' => str_repeat('a', 120)]])->assertOk();
        $this->putSection('lifestyle', ['alcohol' => ['status' => 'current', 'days_per_week' => 7]])->assertOk();
        $this->putSection('sex_health', ['pregnancy_weeks' => 42, 'menopause_age' => 70])->assertOk();
        $this->putSection('sex_health', ['pregnancy_weeks' => 1, 'menopause_age' => 20])->assertOk();
    }

    public function test_reading_date_may_be_one_day_ahead_of_the_server(): void
    {
        $this->signIn();

        $tomorrow = now()->addDay()->toDateString();
        $this->putSection('readings', ['bp' => ['systolic' => 120, 'date' => $tomorrow]])->assertOk();
        $this->putSection('readings', ['bp' => ['systolic' => 120, 'date' => now()->addDays(2)->toDateString()]])
            ->assertStatus(422);
    }

    public function test_partial_readings_are_allowed(): void
    {
        $this->signIn();

        $this->putSection('readings', ['bp' => ['systolic' => 120]])->assertOk();
        $this->putSection('readings', ['bp' => ['diastolic' => 80, 'date' => now()->toDateString()]])->assertOk();
    }

    public function test_pregnancy_sets_due_date(): void
    {
        $this->travelTo('2026-11-23 10:00:00');
        $this->signIn(['gender' => 'female']);

        $this->putSection('sex_health', ['pregnant' => 'yes', 'pregnancy_weeks' => 30])
            ->assertOk()
            ->assertJsonPath('sections.sex_health.due_date', '2027-02-01');

        // Saving again without weeks drops the old due date.
        $this->putSection('sex_health', ['pregnant' => 'no'])
            ->assertOk()
            ->assertJsonMissingPath('sections.sex_health.due_date');
    }

    public function test_resaving_the_same_weeks_keeps_the_due_date(): void
    {
        $this->travelTo('2026-11-23 10:00:00');
        $this->signIn(['gender' => 'female']);
        $this->putSection('sex_health', ['pregnant' => 'yes', 'pregnancy_weeks' => 30])
            ->assertJsonPath('sections.sex_health.due_date', '2027-02-01');

        $this->travelTo('2026-12-23 10:00:00');
        $this->putSection('sex_health', ['pregnant' => 'yes', 'pregnancy_weeks' => 30, 'breastfeeding' => 'no'])
            ->assertOk()
            ->assertJsonPath('sections.sex_health.due_date', '2027-02-01')
            ->assertJsonPath('section_dates.sex_health', '2026-12-23');
    }

    public function test_changing_the_weeks_recomputes_the_due_date(): void
    {
        $this->travelTo('2026-11-23 10:00:00');
        $this->signIn(['gender' => 'female']);
        $this->putSection('sex_health', ['pregnant' => 'yes', 'pregnancy_weeks' => 30])->assertOk();

        $this->travelTo('2026-12-23 10:00:00');
        // 32 weeks on Dec 23 -> 8 weeks left -> Feb 17.
        $this->putSection('sex_health', ['pregnant' => 'yes', 'pregnancy_weeks' => 32])
            ->assertOk()
            ->assertJsonPath('sections.sex_health.due_date', '2027-02-17');
    }

    public function test_no_or_not_sure_pregnancy_stores_no_due_date(): void
    {
        $this->travelTo('2026-11-23 10:00:00');
        $this->signIn(['gender' => 'female']);
        $this->putSection('sex_health', ['pregnant' => 'yes', 'pregnancy_weeks' => 30])->assertOk();

        foreach (['no', 'not_sure'] as $answer) {
            $this->putSection('sex_health', ['pregnant' => $answer, 'pregnancy_weeks' => 30])
                ->assertOk()
                ->assertJsonMissingPath('sections.sex_health.due_date');
        }
    }

    public function test_consent_on_and_off(): void
    {
        $this->travelTo('2026-11-23 10:00:00');
        $user = $this->signIn();

        $this->putJson('/api/health-profile/consent', ['consent' => true])
            ->assertOk()
            ->assertJsonPath('consent', true);
        $profile = HealthProfile::where('user_id', $user->id)->first();
        $this->assertTrue($profile->consent);
        $this->assertNotNull($profile->consent_at);

        $this->putJson('/api/health-profile/consent', ['consent' => false])
            ->assertOk()
            ->assertJsonPath('consent', false);
        $this->assertFalse($profile->fresh()->consent);

        $this->putJson('/api/health-profile/consent', [])->assertStatus(422);
        $this->putJson('/api/health-profile/consent', ['consent' => 'maybe'])->assertStatus(422);
    }

    public function test_consent_off_keeps_the_answers(): void
    {
        $this->signIn();
        $this->putSection('body', ['height_cm' => 170])->assertOk();
        $this->putJson('/api/health-profile/consent', ['consent' => true])->assertOk();

        $this->putJson('/api/health-profile/consent', ['consent' => false])
            ->assertOk()
            ->assertJsonPath('sections.body.height_cm', 170);
    }

    public function test_consent_off_wipes_report_snapshots(): void
    {
        $user = $this->signIn();
        $other = User::factory()->create();
        $mine = $this->report($user, '2026-11-22', ['summary' => 'Age 58', 'removed' => []]);
        $theirs = $this->report($other, '2026-11-22', ['summary' => 'Age 40', 'removed' => []]);
        $this->putJson('/api/health-profile/consent', ['consent' => true])->assertOk();

        $this->assertNotNull($mine->fresh()->profile_snapshot);
        $this->putJson('/api/health-profile/consent', ['consent' => false])->assertOk();

        $this->assertNull($mine->fresh()->profile_snapshot);
        $this->assertSame(['summary' => 'Age 40', 'removed' => []], $theirs->fresh()->profile_snapshot);
        // The report itself stays.
        $this->assertNotNull(HealthReport::find($mine->id));
    }

    public function test_consent_on_keeps_report_snapshots(): void
    {
        $user = $this->signIn();
        $mine = $this->report($user, '2026-11-22', ['summary' => 'Age 58', 'removed' => []]);

        $this->putJson('/api/health-profile/consent', ['consent' => true])->assertOk();

        $this->assertNotNull($mine->fresh()->profile_snapshot);
    }

    public function test_clear_deletes_profile_and_snapshots(): void
    {
        $user = $this->signIn();
        $other = User::factory()->create();
        HealthProfile::create(['user_id' => $other->id, 'consent' => true, 'sections' => ['body' => ['height_cm' => 150]]]);
        $this->putSection('body', ['height_cm' => 170])->assertOk();
        $this->putJson('/api/health-profile/consent', ['consent' => true])->assertOk();
        $mine = $this->report($user, '2026-11-22', ['summary' => 'Age 58', 'removed' => ['Gall Bladder']]);
        $theirs = $this->report($other, '2026-11-22', ['summary' => 'Age 40', 'removed' => []]);

        $this->deleteJson('/api/health-profile')
            ->assertOk()
            ->assertExactJson($this->emptyProfileJson());

        $this->assertSame(0, HealthProfile::where('user_id', $user->id)->count());
        $this->assertNull($mine->fresh()->profile_snapshot);
        $this->assertNotNull($theirs->fresh()->profile_snapshot);
        $this->assertSame(1, HealthProfile::where('user_id', $other->id)->count());
        $this->assertNotNull(HealthReport::find($mine->id));
    }

    public function test_clear_without_a_profile_is_fine(): void
    {
        $this->signIn();

        $this->deleteJson('/api/health-profile')->assertOk()->assertJsonPath('completed_sections', 0);
    }

    public function test_profile_is_owner_only(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        HealthProfile::create([
            'user_id' => $a->id,
            'consent' => true,
            'sections' => ['body' => ['height_cm' => 171]],
            'section_dates' => ['body' => '2026-11-01'],
        ]);

        Sanctum::actingAs($b);
        $json = $this->getJson('/api/health-profile')->assertOk()->json();
        $this->assertFalse($json['consent']);
        $this->assertSame([], $json['sections']);
        $this->assertStringNotContainsString('171', json_encode($json));

        // B's writes land on B's row only.
        $this->putSection('body', ['height_cm' => 150])->assertOk();
        $this->assertSame(['body' => ['height_cm' => 171]], HealthProfile::where('user_id', $a->id)->first()->sections);
        $this->assertSame(['body' => ['height_cm' => 150]], HealthProfile::where('user_id', $b->id)->first()->sections);
    }

    public function test_reminder_rules(): void
    {
        $this->travelTo('2026-11-23 10:00:00');
        $user = $this->signIn();

        // No row.
        $this->assertSame('start', $this->getJson('/api/health-profile')->json('reminder'));

        // Dismissed with no data.
        $this->postJson('/api/health-profile/reminder/dismiss')->assertOk()->assertJsonPath('reminder', null);
        $this->assertNull($this->getJson('/api/health-profile')->json('reminder'));

        $profile = HealthProfile::where('user_id', $user->id)->first();

        // Latest section date 90 days ago -> review; 89 days -> none.
        $profile->update(['reminder_dismissed_at' => null, 'section_dates' => ['body' => '2026-08-25', 'family' => '2026-08-01']]);
        $this->assertSame('review', $this->getJson('/api/health-profile')->json('reminder'));
        $profile->update(['section_dates' => ['body' => '2026-08-26']]);
        $this->assertNull($this->getJson('/api/health-profile')->json('reminder'));

        // Dismissed after the latest date: quiet until 90 days after the dismissal.
        $profile->update(['section_dates' => ['body' => '2026-08-01'], 'reminder_dismissed_at' => '2026-09-01 09:00:00']);
        $this->assertNull($this->getJson('/api/health-profile')->json('reminder'));
        $this->travelTo('2026-11-30 10:00:00'); // 90 days after 2026-09-01
        $this->assertSame('review', $this->getJson('/api/health-profile')->json('reminder'));
        $this->travelTo('2026-11-29 10:00:00'); // 89 days
        $this->assertNull($this->getJson('/api/health-profile')->json('reminder'));

        // Dismissed before the latest date: the latest date counts.
        $this->travelTo('2026-11-23 10:00:00');
        $profile->update(['section_dates' => ['body' => '2026-08-25'], 'reminder_dismissed_at' => '2026-08-01 09:00:00']);
        $this->assertSame('review', $this->getJson('/api/health-profile')->json('reminder'));

        // Pregnancy past its due date, even if dismissed.
        $profile->update([
            'section_dates' => ['sex_health' => '2026-11-20'],
            'sections' => ['sex_health' => ['pregnant' => 'yes', 'pregnancy_weeks' => 40, 'due_date' => '2026-11-22']],
            'reminder_dismissed_at' => '2026-11-23 09:00:00',
        ]);
        $this->assertSame('pregnancy', $this->getJson('/api/health-profile')->json('reminder'));

        // Due today: not yet.
        $profile->update(['sections' => ['sex_health' => ['pregnant' => 'yes', 'due_date' => '2026-11-23']]]);
        $this->assertNull($this->getJson('/api/health-profile')->json('reminder'));
    }

    public function test_pregnancy_without_weeks_asks_for_an_update_after_42_weeks(): void
    {
        $user = $this->signIn();
        $this->travelTo('2026-11-23 10:00:00');
        $profile = HealthProfile::create([
            'user_id' => $user->id,
            'sections' => ['sex_health' => ['pregnant' => 'yes']],
            'section_dates' => ['sex_health' => '2026-10-01'],
        ]);
        $this->assertNull($this->getJson('/api/health-profile')->json('reminder'));

        $profile->update(['section_dates' => ['sex_health' => '2025-11-01']]);
        $this->assertSame('pregnancy', $this->getJson('/api/health-profile')->json('reminder'));
    }

    public function test_dismiss_creates_the_row_when_missing(): void
    {
        $user = $this->signIn();

        $this->postJson('/api/health-profile/reminder/dismiss')->assertOk();

        $profile = HealthProfile::where('user_id', $user->id)->first();
        $this->assertNotNull($profile);
        $this->assertNotNull($profile->reminder_dismissed_at);
        $this->assertFalse((bool) $profile->fresh()->consent);
    }

    public function test_removed_organs_for_gender(): void
    {
        $this->signIn(['gender' => 'female']);
        $this->putSection('operations', ['removed' => [
            'gallbladder' => 'yes', 'prostate' => 'yes', 'uterus_ovaries' => 'not_sure', 'appendix' => 'yes',
        ]])->assertOk()->assertJsonPath('removed_organs', ['Gall Bladder']);
        $this->putSection('operations', ['removed' => ['uterus_ovaries' => 'yes']])
            ->assertJsonPath('removed_organs', ['Uterus']);

        Sanctum::actingAs(User::factory()->create(['gender' => 'male']));
        $this->putSection('operations', ['removed' => ['prostate' => 'yes', 'uterus_ovaries' => 'yes']])
            ->assertOk()->assertJsonPath('removed_organs', ['Prostate']);
        $this->getJson('/api/health-profile')->assertJsonPath('removed_organs', ['Prostate']);
    }

    public function test_nothing_health_related_is_logged(): void
    {
        // Record every log call (message and context), whatever the channel.
        config(['logging.default' => 'null']);
        $logged = [];
        Event::listen(MessageLogged::class, function (MessageLogged $event) use (&$logged) {
            $logged[] = $event->message.' '.json_encode($event->context);
        });

        $this->signIn();
        $this->putSection('conditions', ['other' => ['status' => 'yes', 'detail' => 'MARKER-123']])->assertOk();
        $this->putSection('conditions', ['other' => ['status' => 'yes', 'detail' => str_repeat('MARKER-123', 13)]])->assertStatus(422);
        $this->putJson('/api/health-profile/consent', ['consent' => true])->assertOk();
        $this->getJson('/api/health-profile')->assertOk();
        $this->deleteJson('/api/health-profile')->assertOk();

        foreach ($logged as $line) {
            $this->assertStringNotContainsString('MARKER-123', $line);
        }
    }
}

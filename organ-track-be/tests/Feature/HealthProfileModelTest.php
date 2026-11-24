<?php

namespace Tests\Feature;

use App\Models\HealthProfile;
use App\Models\HealthReport;
use App\Models\User;
use App\Support\HealthProfileSchema;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HealthProfileModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_sections_are_encrypted_at_rest(): void
    {
        $user = User::factory()->create();
        $sections = ['conditions' => ['other' => ['status' => 'yes', 'detail' => 'hiv-marker-value-xyz']]];

        HealthProfile::create(['user_id' => $user->id, 'sections' => $sections]);

        $raw = DB::table('health_profiles')->value('sections');
        $this->assertNotNull($raw);
        $this->assertStringNotContainsString('hiv-marker-value-xyz', $raw);
        $this->assertStringNotContainsString('conditions', $raw);
        $this->assertSame($sections, HealthProfile::first()->sections);
    }

    public function test_profile_snapshot_is_encrypted_at_rest(): void
    {
        $user = User::factory()->create();
        $snapshot = ['summary' => 'Age 58', 'removed' => ['Gall Bladder']];

        $report = HealthReport::create(['user_id' => $user->id, 'report_date' => '2026-11-23']);
        $report->profile_snapshot = $snapshot;
        $report->save();

        $raw = DB::table('health_reports')->value('profile_snapshot');
        $this->assertNotNull($raw);
        $this->assertStringNotContainsString('Age 58', $raw);
        $this->assertStringNotContainsString('Gall Bladder', $raw);
        $this->assertSame($snapshot, HealthReport::first()->profile_snapshot);
    }

    public function test_health_report_hides_the_snapshot_and_job_params(): void
    {
        $user = User::factory()->create();
        $report = HealthReport::create([
            'user_id' => $user->id, 'report_date' => '2026-11-23',
            'profile_snapshot' => ['summary' => 'Age 58', 'removed' => []], 'job_params' => '{"x":1}',
        ]);

        $array = $report->fresh()->toArray();
        $this->assertArrayNotHasKey('profile_snapshot', $array);
        $this->assertArrayNotHasKey('job_params', $array);
    }

    public function test_deleting_user_deletes_profile(): void
    {
        $user = User::factory()->create();
        HealthProfile::create(['user_id' => $user->id, 'consent' => true]);
        $this->assertSame(1, DB::table('health_profiles')->count());

        $user->delete();

        $this->assertSame(0, DB::table('health_profiles')->count());
    }

    public function test_one_profile_per_user(): void
    {
        $user = User::factory()->create();
        HealthProfile::create(['user_id' => $user->id]);

        $this->expectException(UniqueConstraintViolationException::class);
        HealthProfile::create(['user_id' => $user->id]);
    }

    public function test_user_has_one_profile_and_casts_work(): void
    {
        $user = User::factory()->create();
        HealthProfile::create([
            'user_id' => $user->id,
            'consent' => true,
            'consent_at' => '2026-11-23 10:00:00',
            'section_dates' => ['body' => '2026-11-23'],
        ]);

        $profile = $user->fresh()->healthProfile;
        $this->assertTrue($profile->consent);
        $this->assertSame('2026-11-23', $profile->consent_at->toDateString());
        $this->assertSame(['body' => '2026-11-23'], $profile->section_dates);
        $this->assertNull($profile->reminder_dismissed_at);
    }

    public function test_me_does_not_include_health_data(): void
    {
        $user = User::factory()->create();
        HealthProfile::create([
            'user_id' => $user->id,
            'consent' => true,
            'sections' => ['body' => ['height_cm' => 170]],
        ]);
        Sanctum::actingAs($user);

        $json = $this->getJson('/api/me')->assertOk()->json();

        foreach (array_keys($json) as $key) {
            $this->assertStringNotContainsString('health', $key);
            $this->assertStringNotContainsString('sections', $key);
            $this->assertStringNotContainsString('consent', $key);
        }
    }

    public function test_backend_keys_match_fixture(): void
    {
        $fixture = json_decode(file_get_contents(base_path('tests/fixtures/health-profile-keys.json')), true);

        $this->assertSame(HealthProfileSchema::SECTIONS, array_keys($fixture));
        $this->assertEquals($fixture, HealthProfileSchema::keys());
    }

    public function test_frontend_keys_match_backend(): void
    {
        $path = base_path('../organ-track-fe/src/components/healthProfile/schemaKeys.json');
        if (! file_exists($path)) {
            $this->markTestSkipped('Frontend schemaKeys.json does not exist yet.');
        }

        $fixture = json_decode(file_get_contents(base_path('tests/fixtures/health-profile-keys.json')), true);
        $this->assertEquals($fixture, json_decode(file_get_contents($path), true));
    }
}

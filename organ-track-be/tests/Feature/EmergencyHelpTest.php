<?php

namespace Tests\Feature;

use App\Models\EmergencyContact;
use App\Models\User;
use App\Services\AccountService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Tests\TestCase;

class EmergencyHelpTest extends TestCase
{
    use RefreshDatabase;

    private function makeUser(): User
    {
        return User::factory()->create([
            'gender' => 'male',
            'language_preference' => 'Eng',
            'email_verified_at' => now(),
        ]);
    }

    public function test_user_can_crud_up_to_three_sanitized_emergency_contacts(): void
    {
        $user = $this->makeUser();

        // Create 3 contacts cleanly
        $c1 = $this->actingAs($user)->postJson('/api/emergency-contacts', [
            'label' => 'Neighborhood Parahita',
            'phone' => '09-264592227',
            'category' => 'charity',
            'note' => 'Near junction',
        ])->assertCreated()->json('contact');

        $this->actingAs($user)->postJson('/api/emergency-contacts', [
            'label' => 'Daughter Su',
            'phone' => '+95 9 420031107',
            'category' => 'family',
        ])->assertCreated();

        $this->actingAs($user)->postJson('/api/emergency-contacts', [
            'label' => 'Nearby Clinic',
            'phone' => '01-256112',
            'category' => 'clinic',
        ])->assertCreated();

        // 4th contact is rejected with 422
        $this->actingAs($user)->postJson('/api/emergency-contacts', [
            'label' => 'Fourth Number',
            'phone' => '09-5401677',
            'category' => 'charity',
        ])->assertStatus(422);

        // List returns all 3
        $list = $this->actingAs($user)->getJson('/api/emergency-contacts')->assertOk()->json();
        $this->assertCount(3, $list['contacts']);
        $this->assertSame(3, $list['max_contacts']);

        // Update works
        $this->actingAs($user)->putJson("/api/emergency-contacts/{$c1['id']}", [
            'label' => 'Updated Parahita',
            'phone' => '09-264592228',
            'category' => 'charity',
        ])->assertOk()->assertJsonPath('contact.label', 'Updated Parahita');

        // Delete works
        $this->actingAs($user)->deleteJson("/api/emergency-contacts/{$c1['id']}")->assertOk();
        $this->assertDatabaseCount('user_emergency_contacts', 2);
    }

    public function test_phone_validation_blocks_ussd_dtmf_and_non_ascii_digits(): void
    {
        $user = $this->makeUser();

        foreach (['*123#', '09123456;12', '09123,456', 'call me', '၀၉၁၂၃၄၅၆'] as $badPhone) {
            $this->actingAs($user)->postJson('/api/emergency-contacts', [
                'label' => 'Bad Number',
                'phone' => $badPhone,
                'category' => 'charity',
            ])->assertStatus(422)->assertJsonValidationErrors(['phone']);
        }
    }

    public function test_idor_protection_blocks_touching_another_users_contact(): void
    {
        $owner = $this->makeUser();
        $other = $this->makeUser();

        $contact = EmergencyContact::create([
            'user_id' => $owner->id,
            'label' => 'Owner Charity',
            'phone' => '09-5401677',
            'category' => 'charity',
        ]);

        $this->actingAs($other)->putJson("/api/emergency-contacts/{$contact->id}", [
            'label' => 'Hijack',
            'phone' => '09-9999999',
            'category' => 'charity',
        ])->assertNotFound();

        $this->actingAs($other)->deleteJson("/api/emergency-contacts/{$contact->id}")
            ->assertNotFound();
    }

    public function test_public_broken_number_report_validates_and_logs_anonymously(): void
    {
        Log::spy();

        $this->postJson('/api/emergency-directory/report', [
            'entry_id' => 'ygn_moe_say_tanar',
            'reason' => 'no_answer',
        ])->assertOk()->assertJson(['recorded' => true]);

        Log::shouldHaveReceived('warning')->once();

        $this->postJson('/api/emergency-directory/report', [
            'entry_id' => 'bad id!',
            'reason' => 'invalid_reason',
        ])->assertStatus(422);
    }

    public function test_account_export_and_delete_include_emergency_contacts(): void
    {
        $user = $this->makeUser();

        EmergencyContact::create([
            'user_id' => $user->id,
            'label' => 'Local Team',
            'phone' => '09-264592227',
            'category' => 'charity',
        ]);

        $accountService = app(AccountService::class);
        $export = $accountService->exportForUser($user);

        $this->assertArrayHasKey('emergency_contacts', $export);
        $this->assertCount(1, $export['emergency_contacts']);
        $this->assertSame('09-264592227', $export['emergency_contacts'][0]['phone']);

        $accountService->deleteAccount($user);
        $this->assertDatabaseCount('user_emergency_contacts', 0);
    }
}

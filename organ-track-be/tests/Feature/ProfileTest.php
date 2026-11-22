<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_me_includes_the_photo_url_once_a_photo_is_uploaded(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/me')->assertOk()->assertJsonPath('image', null);

        // A real 1x1 PNG (the test PHP has no GD, so fake()->image() is not available).
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $this->post('/api/profile/image', ['image' => UploadedFile::fake()->createWithContent('me.png', $png)], ['Accept' => 'application/json'])
            ->assertOk();

        $image = $this->getJson('/api/me')->assertOk()->json('image');
        $this->assertStringContainsString('storage/profiles/', $image);
        $this->assertSame($image, $this->getJson('/api/profile')->json('image'));
    }

    public function test_name_and_gender_can_be_changed_but_not_the_email(): void
    {
        $user = User::factory()->create(['name' => 'Old', 'gender' => 'female', 'email' => 'old@example.com']);
        Sanctum::actingAs($user);

        $this->putJson('/api/profile', ['name' => 'New Name', 'gender' => 'male', 'email' => 'new@example.com'])->assertOk();

        $user->refresh();
        $this->assertSame('New Name', $user->name);
        $this->assertSame('male', $user->gender);
        $this->assertSame('old@example.com', $user->email);
    }
}

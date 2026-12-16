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

    public function test_me_includes_the_photo_data_uri_once_a_photo_is_uploaded(): void
    {
        Storage::fake('public');
        // A real 1x1 PNG (the test PHP may have no GD, so fake()->image() is not used).
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $legacyPath = UploadedFile::fake()->createWithContent('legacy.png', $png)->store('profiles', 'public');

        $user = User::factory()->create(['image' => $legacyPath]);
        Sanctum::actingAs($user);

        // Legacy disk path still resolves before re-uploading.
        $this->assertStringContainsString('storage/profiles/', $this->getJson('/api/me')->assertOk()->json('image'));

        $uploadRes = $this->post('/api/profile/image', ['image' => UploadedFile::fake()->createWithContent('me.png', $png)], ['Accept' => 'application/json'])
            ->assertOk();

        $image = $uploadRes->json('image');
        $this->assertIsString($image);
        $this->assertStringStartsWith('data:image/', $image);
        $this->assertSame($image, $this->getJson('/api/me')->assertOk()->json('image'));
        $this->assertSame($image, $this->getJson('/api/profile')->assertOk()->json('image'));

        $user->refresh();
        $this->assertNull($user->image);
        $this->assertSame($image, $user->avatar_data);
        Storage::disk('public')->assertMissing($legacyPath);
    }

    public function test_profile_image_rejects_non_image_upload(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->post('/api/profile/image', [
            'image' => UploadedFile::fake()->create('notes.txt', 10, 'text/plain'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonStructure(['messages' => ['image']]);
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

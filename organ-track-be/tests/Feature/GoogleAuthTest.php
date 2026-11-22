<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_users_can_have_a_google_id_and_no_password(): void
    {
        $user = User::factory()->create(['google_id' => 'g-1', 'password' => null]);
        $this->assertNull($user->fresh()->password);
        $this->assertSame('g-1', $user->fresh()->google_id);
    }

    public function test_google_id_is_unique(): void
    {
        User::factory()->create(['google_id' => 'g-1']);
        $this->expectException(\Illuminate\Database\QueryException::class);
        User::factory()->create(['google_id' => 'g-1']);
    }

    public function test_google_id_is_hidden_from_json(): void
    {
        $user = User::factory()->create(['google_id' => 'g-1']);
        $this->assertArrayNotHasKey('google_id', $user->toArray());
    }
}

<?php

namespace Tests\Feature;

use App\Models\OpenSign;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class OpenSignSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_table_has_the_columns(): void
    {
        foreach (['user_id', 'sign_code', 'status', 'opened_on', 'last_asked_on', 'fever_ended_on', 'resolved_on'] as $column) {
            $this->assertTrue(Schema::hasColumn('user_open_signs', $column), $column);
        }
    }

    public function test_a_new_row_is_active_and_dates_are_dates(): void
    {
        $user = User::factory()->create();
        $sign = OpenSign::create(['user_id' => $user->id, 'sign_code' => 'SIGN-SCREEN-01#14', 'opened_on' => '2027-01-11'])->fresh();

        $this->assertSame(OpenSign::STATUS_ACTIVE, $sign->status);
        $this->assertSame('2027-01-11', $sign->opened_on->toDateString());
        $this->assertNull($sign->last_asked_on);
    }

    public function test_deleting_the_user_deletes_the_rows(): void
    {
        $user = User::factory()->create();
        OpenSign::create(['user_id' => $user->id, 'sign_code' => 'SIGN-FEVER-01', 'status' => OpenSign::STATUS_FEVER_WATCH, 'opened_on' => '2027-01-11']);

        $user->delete();

        $this->assertSame(0, OpenSign::count());
    }

    public function test_open_scope_returns_active_and_fever_watch_only(): void
    {
        $user = User::factory()->create();
        foreach (['active', 'fever_watch', 'clinic_seen', 'resolved'] as $i => $status) {
            OpenSign::create(['user_id' => $user->id, 'sign_code' => "X{$i}", 'status' => $status, 'opened_on' => '2027-01-11']);
        }

        $this->assertEqualsCanonicalizing(['active', 'fever_watch'], OpenSign::open()->pluck('status')->all());
    }
}

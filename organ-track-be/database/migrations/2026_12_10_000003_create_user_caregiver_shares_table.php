<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Collation is only set on MySQL/MariaDB (the live database); SQLite
     * (used by the tests) rejects it.
     */
    private function isMysqlFamily(): bool
    {
        return in_array(Schema::getConnection()->getDriverName(), ['mysql', 'mariadb'], true);
    }

    public function up(): void
    {
        if (Schema::hasTable('user_caregiver_shares')) {
            return;
        }

        $mysql = $this->isMysqlFamily();

        Schema::create('user_caregiver_shares', function (Blueprint $table) use ($mysql) {
            if ($mysql) {
                $table->charset = 'utf8mb4';
                $table->collation = 'utf8mb4_unicode_ci';
            }

            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->char('token_hash', 64)->unique();
            $table->string('label', 60);
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->timestamp('last_viewed_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'revoked_at'], 'user_caregiver_shares_user_revoked_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_caregiver_shares');
    }
};

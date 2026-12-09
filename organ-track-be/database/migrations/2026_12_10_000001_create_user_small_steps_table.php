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
        if (Schema::hasTable('user_small_steps')) {
            return;
        }

        $mysql = $this->isMysqlFamily();

        Schema::create('user_small_steps', function (Blueprint $table) use ($mysql) {
            if ($mysql) {
                $table->charset = 'utf8mb4';
                $table->collation = 'utf8mb4_unicode_ci';
            }

            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('habit_code', 40)->nullable();
            $table->string('title_en', 120);
            $table->string('title_mm', 180);
            $table->string('status', 16)->default('active');
            $table->date('started_on');
            $table->date('last_checked_on')->nullable();
            $table->string('last_outcome', 16)->nullable();
            $table->unsignedTinyInteger('streak_7d')->default(0);
            $table->json('recent_outcomes')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status'], 'user_small_steps_user_status_index');
            $table->foreign('user_id', 'user_small_steps_user_id_foreign')
                ->references('id')->on('users')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_small_steps');
    }
};

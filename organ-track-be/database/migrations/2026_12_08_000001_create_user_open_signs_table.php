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
        if (Schema::hasTable('user_open_signs')) {
            return;
        }

        $mysql = $this->isMysqlFamily();

        Schema::create('user_open_signs', function (Blueprint $table) use ($mysql) {
            if ($mysql) {
                $table->charset = 'utf8mb4';
                $table->collation = 'utf8mb4_unicode_ci';
            }

            $table->id();
            $table->unsignedBigInteger('user_id');
            // SIGN-FEVER-01, or SIGN-SCREEN-01#<option number> for a serious warning sign.
            $table->string('sign_code', 32);
            // active, fever_watch, clinic_seen, resolved
            $table->string('status', 16)->default('active');
            $table->date('opened_on');
            $table->date('last_asked_on')->nullable();
            $table->date('fever_ended_on')->nullable();
            $table->date('resolved_on')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status'], 'user_open_signs_user_status_index');
            $table->foreign('user_id', 'user_open_signs_user_id_foreign')
                ->references('id')->on('users')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_open_signs');
    }
};

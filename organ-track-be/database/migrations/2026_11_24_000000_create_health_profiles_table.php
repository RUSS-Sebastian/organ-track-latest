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
        $mysql = $this->isMysqlFamily();

        if (! Schema::hasTable('health_profiles')) {
            Schema::create('health_profiles', function (Blueprint $table) use ($mysql) {
                if ($mysql) {
                    $table->charset = 'utf8mb4';
                    $table->collation = 'utf8mb4_unicode_ci';
                }

                $table->id();
                $table->unsignedBigInteger('user_id');
                $table->boolean('consent')->default(false);
                $table->timestamp('consent_at')->nullable();
                // Encrypted by the model cast (encrypted:array), never plain JSON.
                $table->text('sections')->nullable();
                // Dates only: {section: "YYYY-MM-DD"}.
                $table->json('section_dates')->nullable();
                $table->timestamp('reminder_dismissed_at')->nullable();
                $table->timestamps();

                $table->unique('user_id', 'health_profiles_user_id_unique');
                $table->foreign('user_id', 'health_profiles_user_id_foreign')
                    ->references('id')->on('users')
                    ->cascadeOnDelete();
            });
        }

        if (! Schema::hasColumn('health_reports', 'profile_snapshot')) {
            Schema::table('health_reports', function (Blueprint $table) use ($mysql) {
                // Encrypted by the model cast (encrypted:array).
                $column = $table->text('profile_snapshot')->nullable();
                if ($mysql) {
                    $column->collation('utf8mb4_unicode_ci');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('health_reports', 'profile_snapshot')) {
            Schema::table('health_reports', function (Blueprint $table) {
                $table->dropColumn('profile_snapshot');
            });
        }

        Schema::dropIfExists('health_profiles');
    }
};

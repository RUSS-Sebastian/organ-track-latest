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

        Schema::table('users', function (Blueprint $table) use ($mysql) {
            $google = $table->string('google_id')->nullable()->after('email');
            if ($mysql) {
                $google->collation('utf8mb4_unicode_ci');
            }
            $table->unique('google_id', 'users_google_id_unique');
        });

        // Accounts created through Google have no password.
        Schema::table('users', function (Blueprint $table) use ($mysql) {
            $password = $table->string('password')->nullable();
            if ($mysql) {
                $password->collation('utf8mb4_unicode_ci');
            }
            $password->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique('users_google_id_unique');
            $table->dropColumn('google_id');
        });

        // Only safe while no Google-only users (NULL password) exist.
        Schema::table('users', function (Blueprint $table) {
            $table->string('password')->nullable(false)->change();
        });
    }
};

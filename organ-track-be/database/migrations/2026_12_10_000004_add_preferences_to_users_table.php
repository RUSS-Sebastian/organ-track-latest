<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'day_reset_hour')) {
                $table->unsignedTinyInteger('day_reset_hour')->default(0);
            }
            if (! Schema::hasColumn('users', 'privacy_mask_default')) {
                $table->boolean('privacy_mask_default')->default(false);
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'day_reset_hour')) {
                $table->dropColumn('day_reset_hour');
            }
            if (Schema::hasColumn('users', 'privacy_mask_default')) {
                $table->dropColumn('privacy_mask_default');
            }
        });
    }
};

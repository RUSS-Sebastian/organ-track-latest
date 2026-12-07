<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** The short bilingual note shown after a check-in: {"en": string, "mm": string} or NULL. */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('health_reports', 'note')) {
            return;
        }

        Schema::table('health_reports', function (Blueprint $table) {
            $table->json('note')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('health_reports', function (Blueprint $table) {
            $table->dropColumn('note');
        });
    }
};

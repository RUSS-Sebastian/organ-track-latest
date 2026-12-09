<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('user_open_signs', 'snoozed_until')) {
            return;
        }

        Schema::table('user_open_signs', function (Blueprint $table) {
            $table->date('snoozed_until')->nullable()->after('resolved_on');
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('user_open_signs', 'snoozed_until')) {
            return;
        }

        Schema::table('user_open_signs', function (Blueprint $table) {
            $table->dropColumn('snoozed_until');
        });
    }
};

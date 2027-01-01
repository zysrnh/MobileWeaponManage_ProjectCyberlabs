<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('weapon_histories', 'idempotency_key')) {
            return;
        }

        Schema::table('weapon_histories', function (Blueprint $table) {
            $table->string('idempotency_key', 64)->nullable()->unique()->after('notes');
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('weapon_histories', 'idempotency_key')) {
            return;
        }

        Schema::table('weapon_histories', function (Blueprint $table) {
            $table->dropUnique(['idempotency_key']);
            $table->dropColumn('idempotency_key');
        });
    }
};

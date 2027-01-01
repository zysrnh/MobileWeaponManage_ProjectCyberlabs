<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('weapon_histories', function (Blueprint $table) {
            if (! Schema::hasColumn('weapon_histories', 'returner_name')) {
                $table->string('returner_name', 255)->nullable()->after('borrower_unit');
            }
            if (! Schema::hasColumn('weapon_histories', 'checkout_history_id')) {
                $table->unsignedBigInteger('checkout_history_id')->nullable()->after('weapon_unit_id');
                $table->index('checkout_history_id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('weapon_histories', function (Blueprint $table) {
            if (Schema::hasColumn('weapon_histories', 'checkout_history_id')) {
                $table->dropIndex(['checkout_history_id']);
                $table->dropColumn('checkout_history_id');
            }
            if (Schema::hasColumn('weapon_histories', 'returner_name')) {
                $table->dropColumn('returner_name');
            }
        });
    }
};

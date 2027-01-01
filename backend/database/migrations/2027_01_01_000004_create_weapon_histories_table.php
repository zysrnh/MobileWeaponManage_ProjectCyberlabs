<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('weapon_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('weapon_id')->constrained('weapons')->cascadeOnDelete();
            $table->foreignId('weapon_unit_id')->nullable()->constrained('weapon_units')->nullOnDelete();
            $table->string('unit_code', 100);
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type', 20); // masuk, keluar, pinjam, kembali
            $table->string('borrower_name')->nullable();
            $table->string('borrower_unit')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('occurred_at');
            $table->timestamps();

            $table->index(['type', 'occurred_at']);
            $table->index(['weapon_id', 'occurred_at']);
            $table->index('unit_code');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('weapon_histories');
    }
};

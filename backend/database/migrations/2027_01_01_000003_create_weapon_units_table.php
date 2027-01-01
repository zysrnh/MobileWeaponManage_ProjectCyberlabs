<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('weapon_units', function (Blueprint $table) {
            $table->id();
            $table->foreignId('weapon_id')->constrained('weapons')->cascadeOnDelete();
            $table->string('code', 64)->unique();
            $table->enum('status', ['tersedia', 'keluar'])->default('tersedia');
            $table->timestamp('last_transaction_at')->nullable();
            $table->timestamps();

            $table->index(['weapon_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('weapon_units');
    }
};

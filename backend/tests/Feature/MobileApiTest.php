<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\User;
use App\Models\Weapon;
use App\Models\WeaponUnit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MobileApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_petugas_can_checkout_and_checkin_with_idempotency_and_validation(): void
    {
        $petugas = User::factory()->create(['role' => User::ROLE_PETUGAS]);
        $petinggi = User::factory()->create(['role' => User::ROLE_PETINGGI]);
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

        $category = Category::query()->create(['name' => 'JAT ORGANIK', 'slug' => 'jat-organik']);
        $weapon = Weapon::query()->create([
            'category_id' => $category->id,
            'name' => 'Pistol G-2 Combat',
            'unit' => 'Pucuk',
            'code_prefix' => 'PGC',
            'qr_code' => 'PGC',
        ]);
        $unit = WeaponUnit::query()->create([
            'weapon_id' => $weapon->id,
            'code' => 'BH.EA 017771',
            'status' => WeaponUnit::STATUS_TERSEDIA,
        ]);

        // Admin is blocked from mobile login
        $this->postJson('/api/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertStatus(403);

        // Petugas can login
        $loginRes = $this->postJson('/api/auth/login', [
            'email' => $petugas->email,
            'password' => 'password',
            'device_name' => 'test-phone',
        ])->assertOk()->assertJsonPath('user.role', User::ROLE_PETUGAS);

        $token = $loginRes->json('token');

        // Unknown code rejected
        $this->withToken($token)
            ->getJson('/api/units/lookup?code=INVALID-999&mode=checkout')
            ->assertStatus(404)
            ->assertJsonPath('error_code', 'UNIT_NOT_FOUND');

        // Checkout with idempotency
        $idem = 'uuid-checkout-001';
        $this->withToken($token)
            ->postJson('/api/transactions/checkout', [
                'unit_code' => $unit->code,
                'borrower_name' => 'Serka Budi',
                'borrower_unit' => 'Denma',
                'idempotency_key' => $idem,
            ])->assertCreated();

        // Retry with same idempotency key does not duplicate
        $this->withToken($token)
            ->postJson('/api/transactions/checkout', [
                'unit_code' => $unit->code,
                'borrower_name' => 'Serka Budi',
                'idempotency_key' => $idem,
            ])->assertOk()->assertJsonPath('deduplicated', true);

        $this->assertDatabaseHas('weapon_units', ['id' => $unit->id, 'status' => WeaponUnit::STATUS_KELUAR]);

        // Double checkout rejected
        $this->withToken($token)
            ->postJson('/api/transactions/checkout', [
                'unit_code' => $unit->code,
                'borrower_name' => 'Serka Andi',
            ])->assertStatus(422)->assertJsonPath('error_code', 'UNIT_ALREADY_OUT');

        // Checkin restores status and records returner + checkout link
        $this->withToken($token)
            ->postJson('/api/transactions/checkin', [
                'unit_code' => $unit->code,
                'returner_name' => 'Praka Andi',
                'idempotency_key' => 'uuid-checkin-001',
            ])->assertCreated();

        $this->assertDatabaseHas('weapon_units', ['id' => $unit->id, 'status' => WeaponUnit::STATUS_TERSEDIA]);

        // History contains full custody chain
        $this->withToken($token)
            ->getJson('/api/histories')
            ->assertOk()
            ->assertJsonPath('data.0.custody.checked_out_by', $petugas->name)
            ->assertJsonPath('data.0.custody.borrower_name', 'Serka Budi')
            ->assertJsonPath('data.0.custody.returned_by', 'Praka Andi')
            ->assertJsonPath('data.0.custody.checked_in_by', $petugas->name);

        // Profile & password update work
        $this->withToken($token)
            ->postJson('/api/profile', [
                'name' => 'Petugas Baru',
                'phone' => '081234567890',
            ])->assertOk()
            ->assertJsonPath('user.name', 'Petugas Baru')
            ->assertJsonPath('user.phone', '081234567890');

        $this->withToken($token)
            ->postJson('/api/profile/password', [
                'current_password' => 'wrongpass',
                'password' => 'newpass123',
                'password_confirmation' => 'newpass123',
            ])->assertStatus(422);

        $this->withToken($token)
            ->postJson('/api/profile/password', [
                'current_password' => 'password',
                'password' => 'newpass123',
                'password_confirmation' => 'newpass123',
            ])->assertOk();

        // Double checkin rejected
        $this->withToken($token)
            ->postJson('/api/transactions/checkin', [
                'unit_code' => $unit->code,
            ])->assertStatus(422)->assertJsonPath('error_code', 'UNIT_ALREADY_AVAILABLE');

        // Pimpinan cannot scan
        $this->actingAs($petinggi, 'sanctum')
            ->getJson('/api/units/lookup?code=BH.EA+017771&mode=checkout')
            ->assertStatus(403);
    }
}

<?php

namespace Database\Seeders;

use App\Models\Weapon;
use App\Models\WeaponUnit;
use Illuminate\Database\Seeder;

class WeaponUnitSeeder extends Seeder
{
    /**
     * Sampel awal stok beberapa unit per jenis senjata.
     * Setiap unit memiliki kode unik (yang menjadi isi QR Code).
     */
    private const SAMPLES = [
        'PGC' => [
            ['PGC-0001', WeaponUnit::STATUS_TERSEDIA],
            ['PGC-0002', WeaponUnit::STATUS_TERSEDIA],
            ['PGC-0003', WeaponUnit::STATUS_TERSEDIA],
            ['PGC-0004', WeaponUnit::STATUS_TERSEDIA],
            ['PGC-0005', WeaponUnit::STATUS_TERSEDIA],
            ['PGC-0006', WeaponUnit::STATUS_KELUAR],
        ],
        'SS2V4' => [
            ['SS2V4-0001', WeaponUnit::STATUS_TERSEDIA],
            ['SS2V4-0002', WeaponUnit::STATUS_TERSEDIA],
            ['SS2V4-0003', WeaponUnit::STATUS_TERSEDIA],
            ['SS2V4-0004', WeaponUnit::STATUS_KELUAR],
        ],
        'CR816' => [
            ['CR816-0001', WeaponUnit::STATUS_TERSEDIA],
            ['CR816-0002', WeaponUnit::STATUS_TERSEDIA],
            ['CR816-0003', WeaponUnit::STATUS_TERSEDIA],
        ],
    ];

    public function run(): void
    {
        $weaponsByPrefix = Weapon::query()
            ->whereIn('code_prefix', array_keys(self::SAMPLES))
            ->get()
            ->keyBy('code_prefix');

        foreach (self::SAMPLES as $prefix => $units) {
            $weapon = $weaponsByPrefix->get($prefix);
            if (! $weapon) {
                continue;
            }

            foreach ($units as [$code, $status]) {
                WeaponUnit::updateOrCreate(
                    ['code' => $code],
                    [
                        'weapon_id' => $weapon->id,
                        'status' => $status,
                        'last_transaction_at' => $status === WeaponUnit::STATUS_KELUAR ? now()->subHours(2) : null,
                    ],
                );
            }
        }
    }
}

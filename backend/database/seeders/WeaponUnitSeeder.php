<?php

namespace Database\Seeders;

use App\Models\Weapon;
use App\Models\WeaponHistory;
use App\Models\WeaponUnit;
use Illuminate\Database\Seeder;

class WeaponUnitSeeder extends Seeder
{
    /**
     * Sampel stok awal untuk seluruh 85 jenis senjata.
     * Menjaga unit yang sudah ada dan melengkapi jenis yang masih kosong.
     */
    private const CUSTOM_COUNTS = [
        'PGC' => 6,
        'SS2V4' => 4,
        'CR816' => 3,
    ];

    public function run(): void
    {
        $weapons = Weapon::query()->orderBy('id')->get();
        $now = now();

        foreach ($weapons as $index => $weapon) {
            $targetCount = self::CUSTOM_COUNTS[$weapon->code_prefix] ?? 4;

            for ($i = 1; $i <= $targetCount; $i++) {
                $code = sprintf('%s-%04d', $weapon->code_prefix, $i);
                $isOut = ($i === $targetCount) && ($index % 4 === 0);
                $status = $isOut ? WeaponUnit::STATUS_KELUAR : WeaponUnit::STATUS_TERSEDIA;

                $unit = WeaponUnit::firstOrCreate(
                    ['code' => $code],
                    [
                        'weapon_id' => $weapon->id,
                        'status' => $status,
                        'last_transaction_at' => $isOut ? $now->copy()->subHours(2) : $now->copy()->subDays(1),
                    ],
                );

                if ($unit->wasRecentlyCreated) {
                    WeaponHistory::query()->create([
                        'weapon_id' => $weapon->id,
                        'weapon_unit_id' => $unit->id,
                        'unit_code' => $unit->code,
                        'user_id' => null,
                        'type' => WeaponHistory::TYPE_MASUK,
                        'notes' => 'Pendataan awal stok (Seeder)',
                        'occurred_at' => $now->copy()->subDays(1),
                    ]);

                    if ($isOut) {
                        WeaponHistory::query()->create([
                            'weapon_id' => $weapon->id,
                            'weapon_unit_id' => $unit->id,
                            'unit_code' => $unit->code,
                            'user_id' => null,
                            'type' => WeaponHistory::TYPE_PINJAM,
                            'borrower_name' => 'Petugas Piket Gudang',
                            'borrower_unit' => 'Pusdiklatpassus',
                            'notes' => 'Peminjaman operasional (Seeder)',
                            'occurred_at' => $now->copy()->subHours(2),
                        ]);
                    }
                }
            }
        }
    }
}

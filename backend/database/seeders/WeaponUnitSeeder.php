<?php

namespace Database\Seeders;

use App\Models\Weapon;
use App\Models\WeaponHistory;
use App\Models\WeaponUnit;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class WeaponUnitSeeder extends Seeder
{
    /**
     * Seeder unit stok asli dari Daftar Nominatif B-16 PAL PUSDIKLATPASSUS TW IV TA 2026.
     */
    public function run(): void
    {
        $jsonPath = database_path('seeders/data/b16_weapon_units.json');
        if (! is_file($jsonPath)) {
            $this->command?->warn("File {$jsonPath} tidak ditemukan.");
            return;
        }

        $raw = json_decode((string) file_get_contents($jsonPath), true);
        if (! is_array($raw) || $raw === []) {
            return;
        }

        $weaponsByPrefix = Weapon::query()->pluck('id', 'code_prefix');
        $now = now();

        DB::transaction(function () use ($raw, $weaponsByPrefix, $now) {
            WeaponHistory::query()->delete();
            WeaponUnit::query()->delete();

            $unitRows = [];
            foreach ($raw as $item) {
                $weaponId = $weaponsByPrefix->get($item['prefix'] ?? '');
                $code = trim((string) ($item['code'] ?? ''));
                if (! $weaponId || $code === '') {
                    continue;
                }

                $unitRows[] = [
                    'weapon_id' => $weaponId,
                    'code' => $code,
                    'status' => WeaponUnit::STATUS_TERSEDIA,
                    'last_transaction_at' => $now,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            foreach (array_chunk($unitRows, 500) as $chunk) {
                WeaponUnit::query()->insert($chunk);
            }

            $insertedUnits = WeaponUnit::query()
                ->orderBy('id')
                ->get(['id', 'weapon_id', 'code']);

            $historyRows = [];
            foreach ($insertedUnits as $unit) {
                $historyRows[] = [
                    'weapon_id' => $unit->weapon_id,
                    'weapon_unit_id' => $unit->id,
                    'unit_code' => $unit->code,
                    'user_id' => null,
                    'type' => WeaponHistory::TYPE_MASUK,
                    'borrower_name' => null,
                    'borrower_unit' => null,
                    'notes' => 'Pendataan awal B-16 PAL Pusdiklatpassus TW IV TA 2026',
                    'occurred_at' => $now,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            foreach (array_chunk($historyRows, 500) as $chunk) {
                WeaponHistory::query()->insert($chunk);
            }
        });
    }
}

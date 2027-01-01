<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Weapon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class WeaponSeeder extends Seeder
{
    /**
     * Format: [category_name, weapon_name, unit, code_prefix]
     * Tanpa stok unit (weapon_units belum dibuat/diisi).
     * Setiap senjata mendapat qr_code unik: WPN-{CODE_PREFIX}-{NNN}.
     */
    private const WEAPONS = [
        // JAT ORGANIK (3)
        ['JAT ORGANIK', 'Pistol G-2 Combat', 'Pucuk', 'PGC'],
        ['JAT ORGANIK', 'Pistol Tanfoglio', 'Pucuk', 'PTF'],
        ['JAT ORGANIK', 'Senapan Caracal 816', 'Pucuk', 'CR816'],

        // JAT PENDIDIKAN - PISTOL (21)
        ['JAT PENDIDIKAN - PISTOL', 'Pistol Isyarat', 'Pucuk', 'PIS'],
        ['JAT PENDIDIKAN - PISTOL', 'Pistol Sig Sauer P.226', 'Pucuk', 'SSP226'],
        ['JAT PENDIDIKAN - PISTOL', 'Silencer Sig Sauer', 'Pucuk', 'SLSS'],
        ['JAT PENDIDIKAN - PISTOL', 'Pistol P.2 Pindad', 'Pucuk', 'PP2'],
        ['JAT PENDIDIKAN - PISTOL', 'Pistol Jericho', 'Pucuk', 'PJR'],
        ['JAT PENDIDIKAN - PISTOL', 'Pistol Berreta', 'Pucuk', 'PBR'],
        ['JAT PENDIDIKAN - PISTOL', 'Pistol Glock 17 Gen-4', 'Pucuk', 'G17G4'],
        ['JAT PENDIDIKAN - PISTOL', 'Pistol Glock 34 Gen-4', 'Pucuk', 'G34G4'],
        ['JAT PENDIDIKAN - PISTOL', 'Pistol Canik TP SF', 'Pucuk', 'CTPSF'],
        ['JAT PENDIDIKAN - PISTOL', 'Pistol HK P-7', 'Pucuk', 'HKP7'],
        ['JAT PENDIDIKAN - PISTOL', 'Pistol M1911 A1 USA Cal. 45', 'Pucuk', 'M1911'],
        ['JAT PENDIDIKAN - PISTOL', 'PM Cal.45 USA/Thomson', 'Pucuk', 'PMTHM'],
        ['JAT PENDIDIKAN - PISTOL', 'PM 1 Pindad', 'Pucuk', 'PM1'],
        ['JAT PENDIDIKAN - PISTOL', 'PM HK MP-5 SD-2', 'Pucuk', 'MP5SD2'],
        ['JAT PENDIDIKAN - PISTOL', 'PM HK MP-5 PDW', 'Pucuk', 'MP5PDW'],
        ['JAT PENDIDIKAN - PISTOL', 'MP.5 K Turki 9 mm', 'Pucuk', 'MP5KT'],
        ['JAT PENDIDIKAN - PISTOL', 'MP.5 A-3 Turki 9 mm', 'Pucuk', 'MP5A3T'],
        ['JAT PENDIDIKAN - PISTOL', 'MP-9', 'Pucuk', 'MP9'],
        ['JAT PENDIDIKAN - PISTOL', 'HK MP.5 Jerman', 'Pucuk', 'MP5DE'],
        ['JAT PENDIDIKAN - PISTOL', 'HK MP.5 Jerman Popor tetap', 'Pucuk', 'MP5DEF'],
        ['JAT PENDIDIKAN - PISTOL', 'HK MP-7 A1 Sub Mesin Gun', 'Pucuk', 'MP7A1'],

        // JAT PENDIDIKAN - SENAPAN (15)
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan SS1-V1', 'Pucuk', 'SS1V1'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan SS2-V1', 'Pucuk', 'SS2V1'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan SS2-V4', 'Pucuk', 'SS2V4'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan SS2 V4 A2', 'Pucuk', 'SS2V4A2'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan AK-47 Popor tetap', 'Pucuk', 'AK47T'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan AK-47 Popor lipat', 'Pucuk', 'AK47L'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan AR-15', 'Pucuk', 'AR15'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan SKS', 'Pucuk', 'SKS'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan LE Chrom', 'Pucuk', 'LECHR'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan LE MK-III Cal.303', 'Pucuk', 'LEMK3'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan SP.3', 'Pucuk', 'SP3'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan SIG SG-552', 'Pucuk', 'SG552'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan SIG 516 CQB', 'Pucuk', 'SIG516'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan HK-416 A3 D16,5"', 'Pucuk', 'HK416'],
        ['JAT PENDIDIKAN - SENAPAN', 'Senapan DRD Aptus', 'Pucuk', 'DRDAP'],

        // JAT PENDIDIKAN - SENAPAN ANGIN (1)
        ['JAT PENDIDIKAN - SENAPAN ANGIN', 'Hammerli 5,5 mm', 'Pucuk', 'HML55'],

        // JAT PENDIDIKAN - JAT ALINS/BELAHAN (17)
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'M 16 A1 Belahan', 'Pucuk', 'ALM16B'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'M 16 A1 Nitor', 'Pucuk', 'ALM16N'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'FN FNC Belahan', 'Pucuk', 'ALFNCB'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'FN Minimi Belahan', 'Pucuk', 'ALMNB'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'FN-46 Belahan', 'Pucuk', 'ALFN46'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'Madsen Saetter Belahan', 'Pucuk', 'ALMSB'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'Pistol P1 Pindad Belahan', 'Pucuk', 'ALP1B'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'Pistol P1 Pindad Nitor', 'Pucuk', 'ALP1N'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'Pistol Sig Sauer P.226 Nitor', 'Pucuk', 'ALSSN'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'PM-1 Pindad Belahan', 'Pucuk', 'ALPM1B'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'SP-1', 'Pucuk', 'ALSP1'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'SP-2', 'Pucuk', 'ALSP2'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'SP-3', 'Pucuk', 'ALSP3'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'Senapan SS1 V1 Belahan', 'Pucuk', 'ALSS1B'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'Senapan SS1 V1 Nitor', 'Pucuk', 'ALSS1N'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'Senapan SS1 V5', 'Pucuk', 'ALSS1V5'],
        ['JAT PENDIDIKAN - JAT ALINS/BELAHAN', 'Senapan SS2 V1', 'Pucuk', 'ALSS2V1'],

        // JAT PENDIDIKAN - SHOT GUN (2)
        ['JAT PENDIDIKAN - SHOT GUN', 'Senapan Shot Gun Benelli', 'Pucuk', 'SGBNL'],
        ['JAT PENDIDIKAN - SHOT GUN', 'Fabarm Martial Pistola 11"', 'Pucuk', 'FBM11'],

        // JAT PENDIDIKAN - SENJATA SLT (2)
        ['JAT PENDIDIKAN - SENJATA SLT', 'RL Strim 89', 'Pucuk', 'RLS89'],
        ['JAT PENDIDIKAN - SENJATA SLT', 'Laras SUB Kaliber Strim', 'Pucuk', 'LSKSTR'],

        // JAT PENDIDIKAN - SENJATA SMR (2)
        ['JAT PENDIDIKAN - SENJATA SMR', 'SO Minimi Kal. 5,56 mm', 'Pucuk', 'MN556'],
        ['JAT PENDIDIKAN - SENJATA SMR', 'SMR PARA LMG SELECT FIRE (OOW 249)', 'Pucuk', 'OOW249'],

        // JAT PENDIDIKAN - SENJATA SMS (5)
        ['JAT PENDIDIKAN - SENJATA SMS', 'GPMG', 'Pucuk', 'GPMG'],
        ['JAT PENDIDIKAN - SENJATA SMS', 'SO Minimi 7,62 mm', 'Pucuk', 'MN762'],
        ['JAT PENDIDIKAN - SENJATA SMS', 'Madsen Seater', 'Pucuk', 'MDSST'],
        ['JAT PENDIDIKAN - SENJATA SMS', 'Pindad M2 A2', 'Pucuk', 'M2A2'],
        ['JAT PENDIDIKAN - SENJATA SMS', 'Pindad SM-5', 'Pucuk', 'SM5'],

        // JAT PENDIDIKAN - SENJATA SPG (4)
        ['JAT PENDIDIKAN - SENJATA SPG', 'AGL CIS 40 mm', 'Pucuk', 'AGL40'],
        ['JAT PENDIDIKAN - SENJATA SPG', 'GL M203', 'Pucuk', 'GLM203'],
        ['JAT PENDIDIKAN - SENJATA SPG', 'Senjata SPG A1', 'Pucuk', 'SPGA1'],
        ['JAT PENDIDIKAN - SENJATA SPG', 'Senjata SPG A-1 V-4', 'Pucuk', 'SPGA1V4'],

        // JAT PENDIDIKAN - SENJATA SPR (7)
        ['JAT PENDIDIKAN - SENJATA SPR', 'SPR AW 95 Standard', 'Pucuk', 'AW95'],
        ['JAT PENDIDIKAN - SENJATA SPR', 'SPR AW 98 Standard', 'Pucuk', 'AW98'],
        ['JAT PENDIDIKAN - SENJATA SPR', 'SPR AW Semi Supressed', 'Pucuk', 'AWSS'],
        ['JAT PENDIDIKAN - SENJATA SPR', 'SPR AW Full Supressed', 'Pucuk', 'AWFS'],
        ['JAT PENDIDIKAN - SENJATA SPR', 'SPR AX 308 Bolt', 'Pucuk', 'AX308'],
        ['JAT PENDIDIKAN - SENJATA SPR', 'SPR AX 338', 'Pucuk', 'AX338'],
        ['JAT PENDIDIKAN - SENJATA SPR', 'SPR AX 50', 'Pucuk', 'AX50'],

        // JAT PENDIDIKAN - SENJATA STTB (1)
        ['JAT PENDIDIKAN - SENJATA STTB', 'STTB 82 mm', 'Pucuk', 'STTB82'],

        // JAT PENDIDIKAN - SENJATA MORTIR (4)
        ['JAT PENDIDIKAN - SENJATA MORTIR', 'Mortir 60 mm Komando', 'Pucuk', 'MRT60K'],
        ['JAT PENDIDIKAN - SENJATA MORTIR', 'Mortir 60 mm Tampela', 'Pucuk', 'MRT60T'],
        ['JAT PENDIDIKAN - SENJATA MORTIR', 'Mortir 80/81 mm', 'Pucuk', 'MRT81'],
        ['JAT PENDIDIKAN - SENJATA MORTIR', 'Mortir MO-1', 'Pucuk', 'MRTMO1'],

        // JAT PENDIDIKAN - SENJATA KHUSUS NON API (1)
        ['JAT PENDIDIKAN - SENJATA KHUSUS NON API', 'Crossbow Type Turbo X', 'Pucuk', 'CRBX'],
    ];

    public function run(): void
    {
        $categoriesBySlug = Category::query()->get()->keyBy('slug');

        foreach (self::WEAPONS as $index => [$categoryName, $weaponName, $unit, $prefix]) {
            $slug = Str::slug($categoryName);
            $category = $categoriesBySlug->get($slug);

            if (! $category) {
                $category = Category::updateOrCreate(
                    ['slug' => $slug],
                    ['name' => $categoryName],
                );
                $categoriesBySlug->put($slug, $category);
            }

            $qrCode = sprintf('WPN-%s-%03d', $prefix, $index + 1);

            Weapon::updateOrCreate(
                ['code_prefix' => $prefix],
                [
                    'category_id' => $category->id,
                    'name' => $weaponName,
                    'unit' => $unit,
                    'qr_code' => $qrCode,
                    'image_path' => "/images/weapons/{$prefix}.png",
                ],
            );
        }
    }
}

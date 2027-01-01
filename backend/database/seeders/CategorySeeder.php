<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public const CATEGORIES = [
        'JAT ORGANIK',
        'JAT PENDIDIKAN - PISTOL',
        'JAT PENDIDIKAN - SENAPAN',
        'JAT PENDIDIKAN - SENAPAN ANGIN',
        'JAT PENDIDIKAN - JAT ALINS/BELAHAN',
        'JAT PENDIDIKAN - SHOT GUN',
        'JAT PENDIDIKAN - SENJATA SLT',
        'JAT PENDIDIKAN - SENJATA SMR',
        'JAT PENDIDIKAN - SENJATA SMS',
        'JAT PENDIDIKAN - SENJATA SPG',
        'JAT PENDIDIKAN - SENJATA SPR',
        'JAT PENDIDIKAN - SENJATA STTB',
        'JAT PENDIDIKAN - SENJATA MORTIR',
        'JAT PENDIDIKAN - SENJATA KHUSUS NON API',
    ];

    public function run(): void
    {
        foreach (self::CATEGORIES as $name) {
            $slug = Str::slug($name);

            Category::updateOrCreate(
                ['slug' => $slug],
                ['name' => $name],
            );
        }
    }
}

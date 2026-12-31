<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RoleUserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'Super Admin',
                'email' => 'superadmin@weapon.local',
                'role' => User::ROLE_SUPER_ADMIN,
                'password' => 'password123',
            ],
            [
                'name' => 'Admin Gudang',
                'email' => 'admin@weapon.local',
                'role' => User::ROLE_ADMIN,
                'password' => 'password123',
            ],
            [
                'name' => 'Petugas Scan',
                'email' => 'petugas@weapon.local',
                'role' => User::ROLE_PETUGAS,
                'password' => 'password123',
            ],
            [
                'name' => 'Petinggi',
                'email' => 'petinggi@weapon.local',
                'role' => User::ROLE_PETINGGI,
                'password' => 'password123',
            ],
        ];

        foreach ($users as $item) {
            User::updateOrCreate(
                ['email' => $item['email']],
                [
                    'name' => $item['name'],
                    'role' => $item['role'],
                    'password' => Hash::make($item['password']),
                    'email_verified_at' => now(),
                ],
            );
        }
    }
}

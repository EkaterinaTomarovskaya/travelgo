<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if (!$email || !$password) {
            throw new RuntimeException(
                'Укажите ADMIN_EMAIL и ADMIN_PASSWORD в файле .env'
            );
        }

        $admin = User::firstOrNew([
            'email' => $email,
        ]);

        $admin->name = 'TravelGo Administrator';
        $admin->password = Hash::make($password);
        $admin->role = 'admin';
        $admin->save();
    }
}
<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash; 
class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'ra3544335@gmail.com'], 
            [
                'name' => 'Raheem Ali',
                'password' => Hash::make('password123'), 
                'email_verified_at' => now(),
            ]
        );

        $this->command->info('Admin user login account added to seed pipeline!');

        $this->call([
            CircleSeeder::class,
            DefaulterSeeder::class,
        ]);
    }
}
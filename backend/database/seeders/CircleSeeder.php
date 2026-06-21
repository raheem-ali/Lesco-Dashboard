<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CircleSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('circles')->delete();

        $circles = [
            ['name' => 'Central Lahore Circle'],
            ['name' => 'Eastern Lahore Circle'],
            ['name' => 'Northern Lahore Circle'],
            ['name' => 'Southern Lahore Circle'],
            ['name' => 'Kasur Circle'],
            ['name' => 'Okara Circle'],
            ['name' => 'Sheikhupura Circle'],
            ['name' => 'Nankana Circle'],
        ];

        foreach ($circles as $circle) {
            DB::table('circles')->insert([
                'name' => $circle['name'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
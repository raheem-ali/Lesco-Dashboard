<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class DefaulterSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create();

        DB::table('defaulters')->delete();

        $circleIds = DB::table('circles')->pluck('id')->toArray();

        if (empty($circleIds)) {
            $this->command->error('Please run the CircleSeeder first before injecting defaulters.');
            return;
        }

        $this->command->info('Generating mock defaulter dataset (77,259 rows)...');

        $tariffWeights = [
            'DOM' => 46.6, 'IND' => 21.0, 'AGRI' => 14.1, 'OTHER' => 12.8, 'COM' => 5.5,
        ];
        $groupCode = [
            'DOM' => 'A-1a(01)', 'IND' => 'A-2a(02)', 'AGRI' => 'B-3 Agriculture',
            'OTHER' => 'G-1 General', 'COM' => 'B-2 Commercial',
        ];

        $totalRows = 2000;
        $batchSize = 100;
        $batch = [];
        $inserted = 0;

        for ($i = 0; $i < $totalRows; $i++) {
            $group = $this->weightedRandom($faker, $tariffWeights);
            $isDisconnected = $faker->randomFloat(2, 0, 100) <= 58.5;

            $batch[] = [
                'circle_id' => $faker->randomElement($circleIds),
                'reference_number' => $faker->unique()->numerify('## ##### #######'),
                'consumer_name' => $faker->name(),
                'tariff' => $groupCode[$group],
                'tariff_group' => $group,
                'type' => $faker->randomFloat(2, 0, 100) <= 86.7 ? 'Private' : 'Govt',
                'outstanding_arrears' => $faker->randomFloat(2, 45000, 1250000),
                'months_overdue' => $faker->numberBetween(3, 24),
                'disconnection_status' => $isDisconnected
                    ? $faker->randomElement(['Meter Removed', 'Line Severed'])
                    : 'Pending Notice',
                'last_reading_date' => $faker->dateTimeBetween('-60 days', '-5 days'),
                'created_at' => now(),
                'updated_at' => now(),
            ];

            if (count($batch) >= $batchSize) {
                DB::table('defaulters')->insert($batch);
                $inserted += count($batch);
                $batch = [];
                $this->command->info("Inserted {$inserted} / {$totalRows}...");
            }
        }

        if (!empty($batch)) {
            DB::table('defaulters')->insert($batch);
            $inserted += count($batch);
        }

        $this->command->info("Defaulter list matrix generated: {$inserted} rows.");
    }

    private function weightedRandom($faker, array $weights): string
    {
        $rand = $faker->randomFloat(2, 0, 100);
        $cumulative = 0;
        foreach ($weights as $key => $weight) {
            $cumulative += $weight;
            if ($rand <= $cumulative) return $key;
        }
        return array_key_last($weights);
    }
}
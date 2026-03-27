<?php

namespace Database\Seeders;

use App\Models\FeedbackDimension;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class FeedbackDimensionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $dimensions = [
            [
                'id' => 1,
                'dimension' => 'Responsiveness',
                'description' => 'Ang mga kawani ay handang tumulong, maasikaso, at maagap sa pagsagot ng mga...',
            ],
            [
                'id' => 2,
                'dimension' => 'Reliability',
                'description' => 'Ginawa nang tama ang serbisyo',
            ],
            [
                'id' => 3,
                'dimension' => 'Communication',
                'description' => 'Magalang at mahusay makipag-usap ang mga kawani',
            ],
            [
                'id' => 4,
                'dimension' => 'Integrity',
                'description' => 'Matapat, mapagkakatiwalaan at walang pinapanigan ang mga kawani',
            ],
            [
                'id' => 5,
                'dimension' => 'Assurance',
                'description' => 'Sapat ang kaalaman sa trabaho',
            ],
            [
                'id' => 6,
                'dimension' => 'Outcome',
                'description' => 'Naibigay ang serbisyong kailangan',
            ],
        ];

        foreach ($dimensions as $data) {
            FeedbackDimension::updateOrCreate(
                ['id' => $data['id']],
                [
                    'dimension' => $data['dimension'],
                    'description' => $data['description'],
                ]
            );
        }

    }
}

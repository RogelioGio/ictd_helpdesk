<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ActivitySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $activities = [
            ['id' => 1, 'name' => 'Hardware Support', 'activityCode' => 'ACT-001', 'description' => 'Assistance with hardware-related issues, including troubleshooting, repairs, and maintenance.'],
            ['id' => 2, 'name' => 'Software Support', 'activityCode' => 'ACT-002', 'description' => 'Help with software installation, configuration, updates, and troubleshooting.'],
            ['id' => 3, 'name' => 'Network Support', 'activityCode' => 'ACT-003', 'description' => 'Support for network connectivity issues, including Wi-Fi problems, VPN setup, and network performance optimization.'],
            ['id' => 4, 'name' => 'Account Management', 'activityCode' => 'ACT-004', 'description' => 'Assistance with user account creation, password resets, and access permissions.'],
            ['id' => 5, 'name' => 'Security Support', 'activityCode' => 'ACT-005', 'description' => 'Help with cybersecurity concerns, including virus removal, firewall configuration, and security best practices.'],
        ];

        foreach ($activities as $activity) {
           \App\Models\Activity::updateOrCreate(['id' => $activity['id']], $activity);
        }
    }
}

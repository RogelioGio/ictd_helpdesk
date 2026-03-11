<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Office_Department_Division;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Str; // Added this import

class TicketSeeder extends Seeder
{
    public function run()
    {
        $departments = Office_Department_Division::all();

        foreach ($departments as $dept) {
            $user = User::where('office_department_division_id', $dept->id)->first();
            
            if (!$user) {
                $user = User::factory()->create([
                    'office_department_division_id' => $dept->id,
                    'firstName' => 'Requester', 
                    'lastName'  => $dept->officeCode, 
                ]);
            }

            for ($i = 1; $i <= 2; $i++) {
                Ticket::create([
                    'ticketId' => 'LRA-' . $dept->officeCode . '-' . rand(1000, 9999),
                    'requester_id' => $user->id,
                    'status_id' => rand(1, 6), 
                    'priority_id' => rand(1, 3),
                    'description' => "Automated test ticket #{$i} for " . $dept->name,
                    
                    'activity_id' => 1, 
                    'activitySpecification_id' => 1, 
                    
                    // FIXED: Use Str::random(8) instead of str_random
                    'assetSerialNumber' => 'SN-' . strtoupper(Str::random(8)), 
                    
                    'created_at' => now()->timezone('Asia/Manila'),
                    'updated_at' => now()->timezone('Asia/Manila'),
                ]);
            }
        }
    }
}
<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class SystemAdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::updateOrCreate(
            [
                'email' => 'admin@lra.gov.ph',
                'employeeID' => 'ADM-001',           // Max 7 chars per your rule
                'firstName'  => 'System',            // Min 3 chars
                'middleName' => 'Root',              // Nullable
                'lastName'   => 'Administrator',     // Regex allowed
                'username'   => 'sysadmin',          // Unique
                'password'   => Hash::make('password'),
                'designation'=> 'Information Technology Officer',
                'office_department_division_id' => 16, // OAICTD
                'account_role_id'               => 1,  // System Admin
            ]
        );
    }
}

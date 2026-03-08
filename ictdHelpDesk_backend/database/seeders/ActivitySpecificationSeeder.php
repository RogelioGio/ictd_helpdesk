<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ActivitySpecificationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $specifications = [
            // --- Activity 1: Hardware Support (RHS) ---
            ['activity_id' => 1, 'activitySpecificationCode' => 'RHS-DESK-01', 'name' => 'Desktop Problem', 'description' => 'Issues related to desktop computers including hardware failure, system errors, or performance problems.'],
            ['activity_id' => 1, 'activitySpecificationCode' => 'RHS-PRNT-02', 'name' => 'Printer Problem', 'description' => 'Printer malfunction, connectivity issues, driver errors, or printing failures.'],
            ['activity_id' => 1, 'activitySpecificationCode' => 'RHS-OS-03', 'name' => 'Corrupted Operating System', 'description' => 'Operating system failure, boot errors, corrupted system files, or system crashes requiring repair or reinstallation.'],
            ['activity_id' => 1, 'activitySpecificationCode' => 'RHS-LAP-04', 'name' => 'Laptop Problem', 'description' => 'Hardware or software issues affecting laptop devices including battery, display, or system performance.'],
            ['activity_id' => 1, 'activitySpecificationCode' => 'RHS-SCAN-05', 'name' => 'Scanner Problem', 'description' => 'Scanner device malfunction, driver issues, or connectivity problems.'],
            ['activity_id' => 1, 'activitySpecificationCode' => 'RHS-OTH-06', 'name' => 'Others', 'description' => 'Other hardware or software related issues not covered by the predefined categories.'],

            // --- Activity 2: Installation Services (INS) ---
            ['activity_id' => 2, 'activitySpecificationCode' => 'INS-OS-01', 'name' => 'Reformat/Operating System Upgrade', 'description' => 'Reformatting a device or upgrading the operating system to improve performance, fix system errors, or enhance security and compatibility.'],
            ['activity_id' => 2, 'activitySpecificationCode' => 'INS-MSO-02', 'name' => 'MS Office', 'description' => 'Installation, configuration, or reinstallation of Microsoft Office applications including Word, Excel, PowerPoint, Outlook, and related tools.'],
            ['activity_id' => 2, 'activitySpecificationCode' => 'INS-SCD-03', 'name' => 'Scanner Driver', 'description' => 'Installation or updating of scanner drivers to ensure proper device detection, functionality, and compatibility with the operating system.'],
            ['activity_id' => 2, 'activitySpecificationCode' => 'INS-AV-04', 'name' => 'Antivirus', 'description' => 'Installation and configuration of authorized antivirus or endpoint protection software to safeguard systems against malware and cyber threats.'],
            ['activity_id' => 2, 'activitySpecificationCode' => 'INS-PRD-05', 'name' => 'Printer Driver', 'description' => 'Installation or reinstallation of printer drivers to enable printing services and resolve driver-related issues.'],
            // Note: Entries 12-16 in your list were duplicates of 7-11, usually handled by updateOrCreate

            // --- Activity 3: System Support (ISS) ---
            ['activity_id' => 3, 'activitySpecificationCode' => 'ISS-DMS-01', 'name' => 'DMS', 'description' => 'Support, troubleshooting, and maintenance of the Document Management System including access issues, document retrieval errors, and system configuration concerns.'],
            ['activity_id' => 3, 'activitySpecificationCode' => 'ISS-ENG-02', 'name' => 'eNGAS and eBudget', 'description' => 'Technical assistance and issue resolution related to eNGAS and eBudget systems including login errors, report generation problems, and data processing concerns.'],
            ['activity_id' => 3, 'activitySpecificationCode' => 'ISS-SD-03', 'name' => 'IT Service Desk', 'description' => 'Support for IT Service Desk system issues including ticket creation errors, status updates, user access management, and system performance concerns.'],
            ['activity_id' => 3, 'activitySpecificationCode' => 'ISS-ETS-04', 'name' => 'Expediente Tracking System', 'description' => 'Support and troubleshooting for the Expediente Tracking System including tracking errors, data inconsistencies, and access-related issues.'],

            // --- Activity 4: Others (OTH) ---
            ['activity_id' => 4, 'activitySpecificationCode' => 'OTH-HDI-01', 'name' => 'New hardware delivery inspection', 'description' => 'Inspection and verification of newly delivered hardware equipment to ensure completeness, proper specifications, and operational condition.'],
            ['activity_id' => 4, 'activitySpecificationCode' => 'OTH-GMR-02', 'name' => 'GovMail Reset password', 'description' => 'Password reset assistance and account recovery support for official GovMail email accounts.'],
            ['activity_id' => 4, 'activitySpecificationCode' => 'OTH-DEP-03', 'name' => 'Deployment of IT equipment/installation', 'description' => 'Deployment, setup, and installation of IT equipment including desktops, laptops, printers, and related peripherals.'],
            ['activity_id' => 4, 'activitySpecificationCode' => 'OTH-INT-04', 'name' => 'Internet access issue', 'description' => 'Troubleshooting and resolution of internet connectivity problems including network access, slow connection, and configuration issues.'],
            ['activity_id' => 4, 'activitySpecificationCode' => 'OTH-ITP-05', 'name' => 'IT support on presentation/meetings', 'description' => 'Technical assistance during presentations, meetings, or events including equipment setup, projector configuration, and connectivity support.'],
        ];

        foreach ($specifications as $spec) {
            \App\Models\ActivitySpecifications::updateOrCreate(
                ['activitySpecificationCode' => $spec['activitySpecificationCode']], // Unique identifier for update
                $spec // Data to insert or update
            );
        }
    }
}

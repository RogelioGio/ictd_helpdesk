<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class OfficeDepartmentDivisionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $offices = [
    ['id' => 1, 'officeCode' => 'F-ACCD', 'name' => 'Accounting Division', 'description' => 'Responsible for the management of financial records, payroll, and LRA budgetary disbursements.'],
    ['id' => 2, 'officeCode' => 'ADMINS', 'name' => 'Administrative Service', 'description' => 'Provides general support services including human resources, records, and property management.'],
    ['id' => 3, 'officeCode' => 'FA-BKS', 'name' => 'Bookkeeping Section', 'description' => 'Maintains the systematic record of financial transactions under the Accounting Division.'],
    ['id' => 4, 'officeCode' => 'F-BUDD', 'name' => 'Budget Division', 'description' => 'Handles the preparation and execution of the LRA annual budget and fiscal planning.'],
    ['id' => 5, 'officeCode' => 'FB-BUS', 'name' => 'Budget Section', 'description' => 'Assists the Budget Division in monitoring funds and processing allotment releases.'],
    ['id' => 6, 'officeCode' => 'LO-CAD', 'name' => 'Cadastral Decree Section', 'description' => 'In charge of the preparation and issuance of decrees based on cadastral court decisions.'],
    ['id' => 7, 'officeCode' => 'AG-CSS', 'name' => 'Cashiering Services Section', 'description' => 'Handles collections, deposits, and the disbursement of checks for the agency.'],
    ['id' => 8, 'officeCode' => 'AG-CRS', 'name' => 'Central Records Section', 'description' => 'The central repository for all official correspondence and administrative documents.'],
    ['id' => 9, 'officeCode' => 'FA-DIS', 'name' => 'Disbursement Section', 'description' => 'Responsible for processing payments to creditors, employees, and other LRA obligations.'],
    ['id' => 10, 'officeCode' => 'L-DOCD', 'name' => 'Docket Division', 'description' => 'Manages the registration and archiving of all land-related court cases and land titles.'],
    ['id' => 11, 'officeCode' => 'LD-DVS', 'name' => 'Docket Vault Section', 'description' => 'Secures and manages the physical storage of original certificates of titles and documents.'],
    ['id' => 12, 'officeCode' => 'LD-DIS', 'name' => 'Documentation & Index Section', 'description' => 'Handles the indexing and cataloging of documents for efficient retrieval from the vault.'],
    ['id' => 13, 'officeCode' => 'FINANS', 'name' => 'Financial Service', 'description' => 'Oversees the combined operations of accounting and budgeting for the entire agency.'],
    ['id' => 14, 'officeCode' => 'AS-GSD', 'name' => 'General Services Division', 'description' => 'Responsible for building maintenance, security, transportation, and utility services.'],
    ['id' => 15, 'officeCode' => 'A-HRDD', 'name' => 'Human Resource Development Division', 'description' => 'Manages recruitment, employee welfare, training, and personnel records.'],
    ['id' => 16, 'officeCode' => 'OAICTD', 'name' => 'Information and Communication Technology Division', 'description' => 'Develops and maintains the LRA IT infrastructure, software systems, and help desk support.'],
    ['id' => 17, 'officeCode' => 'LO-LPS', 'name' => 'Land Projection Section', 'description' => 'Verifies land technical descriptions and projections to prevent overlapping of titles.'],
    ['id' => 18, 'officeCode' => 'L-LRCD', 'name' => 'Land Registration Cases Division', 'description' => 'Processes applications for land registration and coordinates with the courts.'],
    ['id' => 19, 'officeCode' => 'L-LRMD', 'name' => 'Land Registration Monitoring Division', 'description' => 'Monitors the status and progress of land registration cases nationwide.'],
    ['id' => 20, 'officeCode' => 'LAROSE', 'name' => 'Land Registration Operation Service', 'description' => 'The primary service branch overseeing all land registration and titling activities.'],
    ['id' => 21, 'officeCode' => 'L-LEGD', 'name' => 'Legal Division', 'description' => 'Provides legal counsel and represents the agency in administrative and judicial proceedings.'],
    ['id' => 22, 'officeCode' => 'LEGALS', 'name' => 'Legal Service', 'description' => 'Oversees the legal division and provides high-level policy advice on land laws.'],
    ['id' => 23, 'officeCode' => 'LO-PES', 'name' => 'LPS Plan Examination Section', 'description' => 'Examines survey plans and technical specifications for land projection.'],
    ['id' => 24, 'officeCode' => 'LRAQMS', 'name' => 'LRA ISO-QMS Core Team', 'description' => 'Maintains the Quality Management System to ensure LRA meets international standards.'],
    ['id' => 25, 'officeCode' => 'OADMIN', 'name' => 'Office of the Administrator', 'description' => 'The highest executive office directing the overall policies and mission of the LRA.'],
    ['id' => 26, 'officeCode' => 'ODAADM', 'name' => 'Office of the Deputy Administrator (Admin)', 'description' => 'Supervises administrative support and financial management services.'],
    ['id' => 27, 'officeCode' => 'ODAOPE', 'name' => 'Office of the Deputy Administrator (Operation)', 'description' => 'Directs the core land registration and projection operations of the agency.'],
    ['id' => 28, 'officeCode' => 'LO-ODS', 'name' => 'Ordinary Decree Section', 'description' => 'Issues decrees of registration for ordinary land registration cases.'],
    ['id' => 29, 'officeCode' => 'LS-ORD', 'name' => 'Original Registration Division', 'description' => 'Manages the first-time registration of land based on judicial or administrative grants.'],
    ['id' => 30, 'officeCode' => 'ODPSPB', 'name' => 'Personnel Selection and Promotion Board', 'description' => 'The committee responsible for screening and evaluating applicants for promotion and hiring.'],
    ['id' => 31, 'officeCode' => 'OAPAMD', 'name' => 'Planning and Management Division', 'description' => 'Conducts strategic planning, project development, and performance monitoring.'],
    ['id' => 32, 'officeCode' => 'AG-PSS', 'name' => 'Property and Supply Section', 'description' => 'Responsible for procurement, inventory management, and distribution of office supplies.'],
    ['id' => 33, 'officeCode' => 'AGPRIS', 'name' => 'Public Relation and Information Section', 'description' => 'Handles public inquiries, media relations, and information dissemination.'],
    ['id' => 34, 'officeCode' => 'LD-PUB', 'name' => 'Publication of Notices Section', 'description' => 'Coordinates the publication of legal notices in the Official Gazette or newspapers.'],
    ['id' => 35, 'officeCode' => 'L-RECD', 'name' => 'Reconstitution Division', 'description' => 'Handles the judicial or administrative restoration of lost or destroyed land titles.'],
    ['id' => 36, 'officeCode' => 'LS-RVS', 'name' => 'Records Verification Section', 'description' => 'Verifies the authenticity of records for title certification and legal requests.'],
    ['id' => 37, 'officeCode' => 'FA-REV', 'name' => 'Revenue Section', 'description' => 'Assists in the accounting of collections and revenue generated from LRA services.'],
    ['id' => 38, 'officeCode' => 'LS-PES', 'name' => 'SCD Plan and Examination Section', 'description' => 'Processes plans for Subdivision and Consolidation cases.'],
    ['id' => 39, 'officeCode' => 'LS-SVS', 'name' => 'SCD Vault I & II Section', 'description' => 'The specific vault facility for Subdivision and Consolidation documents.'],
    ['id' => 40, 'officeCode' => 'FB-STA', 'name' => 'Statistical Section', 'description' => 'Collects and analyzes data regarding agency transactions and performance metrics.'],
    ['id' => 41, 'officeCode' => 'LS-SCD', 'name' => 'Subdivision and Consolidation Division', 'description' => 'Processes applications for splitting one title or merging multiple titles into one.'],
    ['id' => 42, 'officeCode' => 'OADM1N', 'name' => 'Office of the Admin Outgoing', 'description' => 'Temporary internal routing section for administrative documents awaiting dispatch.'],
];
        foreach ($offices as $office) {
            \App\Models\Office_Department_Division::updateOrCreate(['id' => $office['id']], $office);
        }
    }
}

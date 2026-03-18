<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests;
use App\Http\Controllers\Controller;    
use Illuminate\Support\Facades\DB;
use App\Models\Ticket;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\Office_Department_Division;
use App\Models\TicketTimeline;
use Carbon\Carbon;
use App\Services\ReportService;
class ReportsController extends Controller
{
protected $reportService;

    // 2. Inject it via the constructor
    public function __construct(ReportService $reportService)
    {
        $this->reportService = $reportService;
    }

public function generate(Request $request, $type)
{
        
       

        
        
    // 1. Get the data and headers based on the type
    if ($type === 'summary') {
        $rows = $this->reportService->getSummaryData($request->all());
        $reportId = $this->reportService->generateReportId('summary');
        $headers = ['Department', 'Open', 'Assigned', 'Responded', 'Resolved', 'Closed', 'Cancelled', 'Total'];
        $title = "Ticket Summary Report";
        $dataTitle = "Ticket Summary Data";
    } elseif ($type === 'performance') {
        $rows = $this->reportService->getOfficerPerformanceData($request->all());
        $headers = ['Officer Name', 'Total Handled', 'Feedback Count'];
        $title = "Officer Performance Report";
    } elseif ($type === 'satisfaction') {
    // Get the complex category-grouped data from Service
    $categories = $this->reportService->getSatisfactionData($request->all());
    
    $headers = ['Service Dimension', 'Average', 'Percentage', 'Interpretation'];
    $title = "Service Satisfaction Report";
    
    // Flatten the categories into a single list of rows for the template
    // This allows the "Universal Template" to print multiple tables worth of data
    $rows = collect();
    foreach ($categories as $cat) {
        // Optional: Add a separator row for the Category Name
        $rows->put($cat['category_name'], ['', '', '']); 
        
        foreach ($cat['dimensions'] as $dim) {
            $rows->put($dim['name'], [
                $dim['average'],
                $dim['percentage'],
                $dim['interpretation']
            ]);
        }
    }
}
    else {
        abort(404);
    }

    // 2. Resolve the Office Code label dynamically
    // We check for 'department_ids' (array) OR 'department_id' (single)
    $deptIds = $request->get('department_ids', []);
    if ($request->filled('department_id')) {
        $deptIds = [$request->department_id];
    }

  $rawDepts = $request->get('department_ids');
$deptIds = is_string($rawDepts) ? explode(',', $rawDepts) : ($rawDepts ?? []);

$count = count($deptIds);

// 2. New Multi-Code Logic
    if ($count === 0) {
        $officeLabel = "All Departments";
    } elseif ($count <= 10) {
        $officeLabel = \App\Models\Office_Department_Division::whereIn('id', $deptIds)
            ->pluck('officeCode')
            ->implode(', ');
    } else {
        $officeLabel = "$count Selected Departments";
    }

    // 3. Render the PDF
    return Pdf::loadView('reports.template', [
        'reportTitle'  => $title,
        'reportId'     => $reportId ?? null,
        'dataTitle'    => $dataTitle,
        'reportPeriod' => strtoupper($request->filter_type ?? 'All Time'),
        'officeCode'   => $officeLabel, // USE THE DYNAMIC LABEL HERE
        'headers'      => $headers,
        'rows'         => $rows
    ])->setPaper('a4', 'portrait')->setOption(['isPhpEnabled' => true])->stream();
}
public function generateIncidentAnalysisReport(Request $request)
{
    
    return response()->json(['message' => 'Incident Analysis Report generation logic goes here.']);
}   

// public function getLatestStatus(Request $request)
// {
//     $filter = $request->query('filter', 'day'); 
//     $targetDate = $request->query('date', now()->toDateString());
    
//     $end = \Carbon\Carbon::parse($targetDate)->endOfDay();
    
//     $start = match($filter) {
//         'week'   => \Carbon\Carbon::parse($targetDate)->subDays(7)->startOfDay(),
//         '30days' => \Carbon\Carbon::parse($targetDate)->subDays(30)->startOfDay(),
//         default  => \Carbon\Carbon::parse($targetDate)->startOfDay(),
//     };

//     // 1. Simple Activity Fetch (No "Latest" subquery)
//     // This grabs EVERY status change that happened in this time window
//     $report = TicketTimeline::whereBetween('created_at', [$start, $end])->get();

//     // 2. Group by Date and Aggregate
//     $dailyReport = $report->groupBy(function($item) {
//         return $item->created_at->toDateString(); 
//     })->map(function ($dayGroup, $date) {
//         $openCount = $dayGroup->where('status_id', 1)->count();
//         $resolvedCount = $dayGroup->where('status_id', 4)->count();

//         return [
//             'date'           => $date,
//             'Open'           => $openCount,
//             'Assigned'       => $dayGroup->where('status_id', 2)->count(),
//             'Responded'      => $dayGroup->where('status_id', 3)->count(),
//             'Resolved'       => $resolvedCount,
//             'Closed'         => $dayGroup->where('status_id', 5)->count(),
//             'DailyTotal'     => $dayGroup->count(),
            
//             // Resolution Rate: (Resolved / Open) * 100
//             'ResolutionRate' => $openCount > 0 
//                 ? round(($resolvedCount / $openCount) * 100, 2) . '%' 
//                 : ($resolvedCount > 0 ? '100%' : '0%') 
//         ];
//     })->values();

//     return response()->json([
//         'Span'  => $filter,
//         'Range' => [
//             'Start' => $start->toDateString(),
//             'End'   => $end->toDateString(),
//         ],
//         'Data'  => $dailyReport,
//     ]);
// }
}
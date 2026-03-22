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
    // 1. Get the unified report data
    $reportData = $this->getReportData($request, $type);

    // 2. Check the request: Do they want JSON (UI) or PDF?
    if ($request->wantsJson() || $request->get('format') === 'json') {
        return response()->json($reportData);
    }

    // 3. Otherwise, render the PDF
    return Pdf::loadView('reports.template', [
        'reportTitle'  => $reportData['title'],
        'reportId'     => $reportData['reportId'] ?? null,
        'dataTitle'    => $reportData['dataTitle'] ?? null,
        'reportPeriod' => strtoupper($request->filter_type ?? 'All Time'),
        'officeCode'   => $this->reportService->resolveOfficeLabel($request->all()),
        'headers'      => $reportData['headers'],
        'rows'         => $reportData['rows']
    ])
    ->setPaper('a4', 'portrait')
    ->setOption(['isPhpEnabled' => true])
    ->stream();
}

/**
 * Internal helper to keep the logic in one place
 */
private function getReportData(Request $request, $type)
{
    return match ($type) {
        'summary' => [
            'rows'      => $this->reportService->getSummaryData($request->all()),
            'headers'   => ['Department', 'Open', 'Assigned', 'Responded', 'Resolved', 'Closed', 'Cancelled', 'Total'],
            'title'     => "Ticket Summary Report",
            'dataTitle' => "Ticket Summary Data",
            'reportId'  => $this->reportService->generateReportId('summary'),
        ],
        'performance' => [
            'rows'      => $this->reportService->getOfficerPerformanceData($request->all()),
            'headers'   => ['Officer Name', 'Total Handled', 'Feedback Count'],
            'title'     => "Officer Performance Report",
            'dataTitle' => "Officer Performance Data",
            'reportId' => $this->reportService->generateReportId('perfomance'),
        ],
        'satisfaction' => [
            'rows'      => $this->reportService->getFlattenedSatisfactionData($request->all()),
            'headers'   => ['Service Dimension', 'Average', 'Percentage', 'Interpretation'],
            'title'     => "Service Satisfaction Report",
            'dataTitle' => "Service Satisfaction Data",
            'reportId' => $this->reportService->generateReportId('satisfaction'),
        ],
        'incident_analysis' => [
        'rows'      => $this->reportService->getIncidentsData($request->all()),
        'headers'   => ['Activity Category', 'Issue Category', 'Ticket Count', 'Percentage'],
        'title'     => "Incident Analysis Report",
        'dataTitle' => "Detailed Breakdown by Department",
        'reportId'  => $this->reportService->generateReportId('incident'),
         ],
        default => abort(404),
    };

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
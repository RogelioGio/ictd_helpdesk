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
    // --- SINGLE TICKET LOGIC START ---
    if ($type === 'single-ticket') {
        // We use 'responder' and 'timeline' because those are the names in your Ticket model
$ticket = \App\Models\Ticket::with(['responder', 'timeline', 'requester',])->findOrFail($request->id);
        
        return Pdf::loadView('reports.single_ticket', [
            'ticket'       => $ticket,
            'reportTitle'  => 'Tickets Details',
            'reportId'     => $ticket->ticketId, // Using ticketId from your $fillable
            'officeCode'   => $this->reportService->resolveOfficeLabel($request->all()),
            'reportPeriod' => strtoupper($ticket->created_at->format('F d, Y')),
        ])
        ->setPaper('a4', 'portrait')
        ->setOption(['isPhpEnabled' => true])
        ->stream();
    }
    // --- SINGLE TICKET LOGIC END ---

    // ... rest of your existing summary table code remains exactly the same ...
    $reportData = $this->getReportData($request, $type);
    $hasData = !empty($reportData['rows']) && count($reportData['rows']) > 0;

    if (($request->wantsJson() || $request->get('format') === 'json') && !$hasData) {
        return response()->json(['status' => 'empty', 'message' => 'No data found.'], 404);
    }

    return Pdf::loadView('reports.template', [
        'reportTitle'  => $reportData['title'],
        'reportId'     => $reportData['reportId'] ?? null,
        'dataTitle'    => $reportData['dataTitle'] ?? null,
        'hasData'      => $hasData, 
        'reportPeriod' => (function() use ($request) {
            $type = $request->filter_type;
            $now = now();
            if ($type === 'day') {
                $date = $request->date ? \Carbon\Carbon::parse($request->date) : $now;
                return strtoupper($date->format('F d, Y'));
            }
            if ($type === 'weekly') {
                $week = $request->week ?? $now->weekOfYear;
                $start = $now->copy()->setISODate($now->year, $week)->startOfWeek();
                $end = $start->copy()->endOfWeek();
                return strtoupper($start->format('M d') . ' - ' . $end->format('M d, Y'));
            }
            if ($type === 'monthly') {
                $month = $request->month ?? $now->month;
                $start = \Carbon\Carbon::createFromDate($now->year, $month, 1);
                $isCurrentMonth = (int)$month === (int)$now->month;
                $end = $isCurrentMonth ? $now : $start->copy()->endOfMonth();
                return strtoupper($start->format('M d') . ' - ' . $end->format('M d, Y'));
            }
            return strtoupper($type ?? 'All Time');
        })(),
        'officeCode'   => $this->reportService->resolveOfficeLabel($request->all()),
        'headers'      => $reportData['headers'],
        'rows'         => $reportData['rows']
    ])
    ->setPaper('a4', 'portrait')
    ->setOption(['isPhpEnabled' => true])
    ->stream();
}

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
// public function generateIncidentAnalysisReport(Request $request)
// {
    
//     return response()->json(['message' => 'Incident Analysis Report generation logic goes here.']);
// }   

}
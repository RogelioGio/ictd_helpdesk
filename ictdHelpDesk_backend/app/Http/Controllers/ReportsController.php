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
class ReportsController extends Controller
{
public function generateSummaryReport(Request $request)
{
    // 1. Start the Query
    $query = Ticket::query()->with(['requester.office_department_division', 'status', 'priority']);

    // 2. Apply Status Filter
    if ($request->status_filter) {
        $query->where('status_id', $request->status_filter);
    }

    // 3. Apply Date Period Logic (MUST be before ->get())
    $reportPeriod = "All Time";
    if ($request->filter_type === 'monthly') {
        $query->whereMonth('created_at', now()->month)
              ->whereYear('created_at', now()->year); // Added year for accuracy
        $reportPeriod = now()->format('F Y');
    }

    // 4. Apply Department Filter (If specifically requested)
    $officeCode = 'All Departments'; 
    if ($request->department_id) {
        $query->whereHas('requester', function($q) use ($request) {
            $q->where('office_department_division_id', $request->department_id);
        });
        
        $dept = Office_Department_Division::find($request->department_id);
        $officeCode = $dept ? $dept->officeCode : 'All Departments';
    }

    
    $entries = $query->get();

   
    $headers = ['Department', 'Open', 'Assigned', 'Responded', 'Resolved', 'Closed', 'Cancelled', 'Total'];
    $reportTitle = "Ticket Summary Report";

 
    $rows = $entries->groupBy(fn($t) => $t->requester->office_department_division->name ?? 'Unassigned')
        ->map(fn($dept) => [
            $dept->where('status_id', 1)->count(),
            $dept->where('status_id', 2)->count(),
            $dept->where('status_id', 3)->count(),
            $dept->where('status_id', 4)->count(),
            $dept->where('status_id', 5)->count(),
            $dept->where('status_id', 6)->count(),
            $dept->count(),
        ]);

   
    return Pdf::loadView('reports.template', [
        'headers'      => $headers,
        'rows'         => $rows,
        'officeCode'   => $officeCode, // Shows in the row from image_7fa539
        'reportTitle'  => $reportTitle,
        'reportPeriod' => $reportPeriod,
        'totalTickets' => $entries->count()
    ])->setPaper('a4', 'portrait')->stream('Summary_Report.pdf');
}
public function generateTicketStatusReport(Request $request)
{
    // 1. Fetch tickets with necessary relationships
    $query = Ticket::with(['requester.office_department_division', 'status', 'priority', 'responder']);

    // 2. Apply your filters (Status, Department, Date Period)
    if ($request->status_filter) { $query->where('status_id', $request->status_filter); }
    if ($request->department_id) {
        $query->whereHas('requester', fn($q) => $q->where('office_department_division_id', $request->department_id));
    }
    
    // Date Period Logic
    $reportPeriod = "All Time";
    if ($request->filter_type === 'monthly') {
        $query->whereMonth('created_at', now()->month);
        $reportPeriod = now()->format('F Y');
    }

    $tickets = $query->get();

    // 3. Define the Dynamic Headers
    $headers = [
        'Ticket ID', 'Created Date', 'Status', 'Asset #', 
        'Start', 'Priority', 'End', 'Closed Date', 'Officer'
    ];
$reportTitle = "Ticket Status Report";
    // 4. Map the data into the 'rows' format the template expects
    // $label will be the Ticket ID, $values will be the rest of the columns
    $rows = $tickets->mapWithKeys(fn($t) => [
        $t->ticketId => [
            $t->created_at->format('m/d/Y'),
            $t->status->name ?? 'N/A',
            $t->assetSerialNumber ?? 'N/A',
            $t->assignementDate ? $t->assignementDate->format('m/d/Y h:iA') : 'N/A',
            $t->priority->name ?? 'N/A',
            $t->respondedDate ? $t->respondedDate->format('m/d/Y h:iA') : 'N/A',
            $t->dateClosed ? (\is_string($t->dateClosed) ? \Carbon\Carbon::parse($t->dateClosed)->format('m/d/Y h:iA') : $t->dateClosed->format('m/d/Y h:iA')) : 'N/A',
            $t->responder->first() ? $t->responder->first()->firstName : 'Unassigned'
        ]
    ]);
$officeCode = 'All Departments'; // Default
    if ($request->department_id) {
        $dept = Office_Department_Division::find($request->department_id);
        $officeCode = $dept ? $dept->officeCode : 'All Departments';
    }
    return Pdf::loadView('reports.template', [
        'headers' => $headers,
        'rows' => $rows,
        'officeCode' => $officeCode,
        'reportTitle' => $reportTitle,
        'reportPeriod' => $reportPeriod
    ])->setPaper('a4', 'portrait')->stream();
}
// public function  generateManagerReport(Request $request)
// {
//     $query = Ticket::with(['requester.office_department_division', 'status', 'priority', 'responder']);

//    if ($request->status_filter) { $query->where('status_id', $request->status_filter); }
//     if ($request->department_id) {
//         $query->whereHas('requester', fn($q) => $q->where('office_department_division_id', $request->department_id));
//     }
    
//     // Date Period Logic
//     $reportPeriod = "All Time";
//     if ($request->filter_type === 'monthly') {
//         $query->whereMonth('created_at', now()->month);
//         $reportPeriod = now()->format('F Y');
//     }

// }

public function generateOfficerPerformanceReport(Request $request)
{
    // 1. Eager load responders (the collection of officers)
    $query = Ticket::with(['responder', 'feedback']);

    if ($request->filter_type === 'monthly') {
        $query->whereMonth('created_at', now()->month)->whereYear('created_at', now()->year);
    }

    $tickets = $query->get();
    $officerStats = [];

    // 2. Loop through tickets and their multiple responders
    foreach ($tickets as $ticket) {
        foreach ($ticket->responder as $officer) {
            $name = $officer->firstName . ' ' . $officer->lastName;

            if (!isset($officerStats[$name])) {
                $officerStats[$name] = [
                    'total' => 0,
                    'feedback' => 0
                ];
            }

            $officerStats[$name]['total']++;
            
           
            if ($ticket->feedback) {
                $officerStats[$name]['feedback']++;
            }
        }
    }

    $reportTitle = "Officer Performance Report";
     $officeCode = 'All Departments'; // Default
    $headers = ['Officer Name', 'Total Tickets Handled', 'Total Tickets with Feedback',];
    
    $rows = collect($officerStats)->map(function ($stats) {
        $rate = $stats['total'] > 0 ? round(($stats['feedback'] / $stats['total']) * 100, 2) : 0;
        
        return [
            $stats['total'],
            $stats['feedback'],
        ];
    });

    return Pdf::loadView('reports.template', [
        'headers'      => $headers,
        'rows'         => $rows,
        'reportTitle'  => $reportTitle,
        'reportPeriod' => $request->filter_type ?? 'All Time',
        'officeCode'   => 'ICTD Service Desk'
    ])->setPaper('a4', 'portrait')->stream();
}

public function generateCancellationRateReport(Request $request)
{
    $query = Ticket::where('status_id', 6)
        ->with(['cancelReasons', 'requester.office_department_division']);

    $entries = $query->get();
    $totalCount = max($entries->count(), 1);

    // TABLE 1: Activity Specification
    $table1Headers = ['ACTIVITY SPECIFICATION', 'TOTAL CANCELLED', 'CANCELLATION RATE'];
    $table1Rows = $entries->flatMap->cancelReasons
        ->groupBy(fn($r) => strtoupper($r->pivot->custom_reason ?? $r->reason ?? 'UNDEFINED'))
        ->map(fn($group) => [
            $group->count(),
            number_format(($group->count() / $totalCount) * 100, 2) . '%'
        ]);

    // TABLE 2: Reason per Department
    $table2Headers = ['DEPARTMENT', 'CANCELLED', 'RESOLVED', 'UNABLE', 'DUP', 'OTHER', '% OF'];
    $table2Rows = $entries->groupBy(fn($t) => strtoupper($t->requester->office_department_division->name ?? 'UNKNOWN'))
        ->map(function ($deptGroup) use ($totalCount) {
            $count = $deptGroup->count();
            return [
                $count,
                $deptGroup->filter(fn($t) => $t->cancelReasons->contains('id', 1))->count(),
                $deptGroup->filter(fn($t) => $t->cancelReasons->contains('id', 2))->count(),
                $deptGroup->filter(fn($t) => $t->cancelReasons->contains('id', 3))->count(),
                $deptGroup->filter(fn($t) => $t->cancelReasons->contains('id', 4))->count(),
                number_format(($count / $totalCount) * 100, 2) . '%'
            ];
        });

    return Pdf::loadView('reports.cancel', [
        'reportTitle'  => 'CANCELLATION RATE REPORT',
        'reportPeriod' => strtoupper($request->filter_type ?? 'ALL TIME'),
        'officeCode'   => strtoupper($request->officeCode ?? 'ALL UNITS'),
        'table1'       => ['headers' => $table1Headers, 'rows' => $table1Rows],
        'table2'       => ['headers' => $table2Headers, 'rows' => $table2Rows],
    ])->setPaper('a4', 'portrait')->stream();
}

public function generateIncidentAnalysisReport(Request $request)
{
    
    return response()->json(['message' => 'Incident Analysis Report generation logic goes here.']);
}   

public function getLatestStatus(Request $request)
{
    $filter = $request->query('filter', 'day'); 
    $targetDate = $request->query('date', now()->toDateString());
    
    $end = \Carbon\Carbon::parse($targetDate)->endOfDay();
    
    $start = match($filter) {
        'week'   => \Carbon\Carbon::parse($targetDate)->subDays(7)->startOfDay(),
        '30days' => \Carbon\Carbon::parse($targetDate)->subDays(30)->startOfDay(),
        default  => \Carbon\Carbon::parse($targetDate)->startOfDay(),
    };

    // 1. Simple Activity Fetch (No "Latest" subquery)
    // This grabs EVERY status change that happened in this time window
    $report = TicketTimeline::whereBetween('created_at', [$start, $end])->get();

    // 2. Group by Date and Aggregate
    $dailyReport = $report->groupBy(function($item) {
        return $item->created_at->toDateString(); 
    })->map(function ($dayGroup, $date) {
        $openCount = $dayGroup->where('status_id', 1)->count();
        $resolvedCount = $dayGroup->where('status_id', 4)->count();

        return [
            'date'           => $date,
            'Open'           => $openCount,
            'Assigned'       => $dayGroup->where('status_id', 2)->count(),
            'Responded'      => $dayGroup->where('status_id', 3)->count(),
            'Resolved'       => $resolvedCount,
            'Closed'         => $dayGroup->where('status_id', 5)->count(),
            'DailyTotal'     => $dayGroup->count(),
            
            // Resolution Rate: (Resolved / Open) * 100
            'ResolutionRate' => $openCount > 0 
                ? round(($resolvedCount / $openCount) * 100, 2) . '%' 
                : ($resolvedCount > 0 ? '100%' : '0%') 
        ];
    })->values();

    return response()->json([
        'Span'  => $filter,
        'Range' => [
            'Start' => $start->toDateString(),
            'End'   => $end->toDateString(),
        ],
        'Data'  => $dailyReport,
    ]);
}
}
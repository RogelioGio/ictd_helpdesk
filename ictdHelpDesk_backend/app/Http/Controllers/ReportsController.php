<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests;
use App\Http\Controllers\Controller;    
use Illuminate\Support\Facades\DB;
use App\Models\Ticket;
use Barryvdh\DomPDF\Facade\Pdf;
class ReportsController extends Controller
{
    public function generateSummaryReport(Request $request)
{
    $query = Ticket::query()->with(['requester.office_department_division', 'status', 'priority']);

if ($request->status_filter) {
        $query->where('status_id', $request->status_filter);
    }
    
    // ... filtering logic (same as before) ...
    $entries = $query->get();

    // 1. Define your dynamic headers
    $headers = ['Department', 'Open', 'Assigned', 'Responded', 'Resolved', 'Closed', 'Cancelled', 'Total'];

    // 2. Prepare your dynamic rows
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

    $data = [
        'reportTitle'    => 'DEPARTMENT SUMMARY REPORT',
        'reportPeriod'   => $request->filter_type ?? 'All Time',
        'headers'        => $headers,
        'rows'           => $rows,
        'totalTickets'   => $entries->count(),
        'resolvedTickets'=> $entries->where('status_id', 4)->count(),
        'openTickets'    => $entries->where('status_id', 1)->count(),
        'closedTickets'  => $entries->where('status_id', 5)->count(),
    ];

    return Pdf::loadView('reports.template', $data)
              ->setPaper('a4')
              ->stream();
}
}

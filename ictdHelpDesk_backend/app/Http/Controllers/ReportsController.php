<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests;
use App\Http\Controllers\Controller;
use App\Http\Resources\CancellationReport;
use App\Http\Resources\IncidentDensityResource;
use App\Http\Resources\ServiceSatisfactionResource;
use App\Http\Resources\TicketResource;
use App\Http\Resources\TicketSummaryResource;
use App\Http\Resources\UserResource;
use App\Models\Activity;
use App\Models\ActivitySpecifications;
use App\Models\Cancellation;
use App\Models\CancelReason;
use App\Models\Feedback;
use App\Models\FeedbackDimension;
use App\Models\FeedbackResponse;
use Illuminate\Support\Facades\DB;
use App\Models\Ticket;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\Office_Department_Division;
use App\Models\TicketRelevance;
use App\Models\TicketStatus;
use App\Models\TicketTimeline;
use App\Models\User;
use Carbon\Carbon;
use App\Services\ReportService;
use Illuminate\Support\Facades\Auth;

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



public function ticketsummarydata(){
    $statuses = ['Open', 'Assigned', 'Responded', 'Resolved', 'Closed', 'Cancelled'];
    $priorities = ['Low', 'Medium', 'High', 'Critical'];



    $totalTickets = Ticket::count();
    // Computations;
    $criticality = TicketRelevance::withCount('tickets')->get();
    $criticalityLevelWeight = [
        'low' => 1,
        'medium' => 2,
        'high' => 3,
        'critical' => 4,
    ];
    $totalweighted = 0;
    $hasCriticality = 0;
    foreach($criticality as $item) {
        $name = strtolower($item->name);
        if(isset($criticalityLevelWeight[$name])) {
            $totalweighted += $criticalityLevelWeight[$name] * $item->tickets_count;
            $hasCriticality += $item->tickets_count;
        }
    }
    $criticalityAverage = $totalTickets > 0 ? round($totalweighted / $hasCriticality, 2) : 0;
    return new TicketSummaryResource((object) [
        'status' => TicketStatus::withCount('tickets')->get(),
        'criticality' => $criticality,
        'totalTickets' => $totalTickets,
        'criticalityAverage' => $criticalityAverage,
        // DepartmentList
        'departmentBreakdown' => Office_Department_Division::has('tickets')->withCount(array_merge(
            ['tickets'],
            // Status
            collect($statuses)->mapWithKeys(function($status) {
                return ["tickets as " . strtolower($status) . "_count" => function($q) use ($status) {
                    $q->whereHas('status', fn($q) => $q->where('name', $status));
                }];
            })->toArray(),
            // Priorities
            collect($priorities)->mapWithKeys(function($priority) {
                return ["tickets as " . strtolower($priority) . "_count" => function($q) use ($priority) {
                    $q->whereHas('priority', fn($q) => $q->where('name', $priority));
                }];
            })->toArray()

        ))->get(),
    ]);

}

    public function incidentdensitydata(Request $request){
        return new IncidentDensityResource((object) [
            'activities' => Activity::withCount('tickets')->get(),
            'activitySpecificationsPerActivity' => Activity::with('activitySpecifications')->get(),
            'activitySpecifications' => ActivitySpecifications::withCount('tickets')->get(),
        ]);
    }

    public function cancellationreportdata() {
        $cancelledTickets = Cancellation::all()->groupBy(function($item){
            return $item->created_at->format('Y-m-01');
        });

        $canlledTicketTrend = $cancelledTickets->map(function ($item, $date) {
        return [
            'date' => $date,
            'cancelled_tickets' => $item->count(),
        ];
        })->values();

        $totalTickets = Ticket::count();
        $totalCancelled = Cancellation::count();
        $cancellationPercent = $totalTickets > 0 ? round(($totalCancelled / $totalTickets) * 100, 2) : 0;

        $cancellReason = CancelReason::withCount('cancellations')->get();

        $cancelledTicketsbyDepartment = Office_Department_Division::whereHas('tickets')->withCount(['tickets as cancelled_count' => function($q) {
            $q->whereHas('status', fn($q) => $q->where('name', 'Cancelled'));
        }])->get();

        $cancelledTicketsbyActivitySpecification = ActivitySpecifications::withCount(['tickets as cancelled_count' => function($q) {
            $q->whereHas('status', fn($q) => $q->where('name', 'Cancelled'));
        }])->get();

        return new CancellationReport((object) [
            "cancellationTrend" => $canlledTicketTrend,
            "totalCancelled" => $totalCancelled,
            "cancellationPercent" => $cancellationPercent,
            "cancellationReasonList" => $cancellReason,
            "cancelledTicketByDepartment" => $cancelledTicketsbyDepartment,
            'cancelledTicketByActivitySpecification' => $cancelledTicketsbyActivitySpecification,
        ]);
    }

    public function servicesatisfactiondata(){

        $now = Carbon::now();
        $feedbackCount = Feedback::count();
        $feedbacks = Feedback::with('feedbackResponses')
                    ->get()
                    ->groupBy(function($item){
                        return $item->created_at->format('Y-m-01');
                    })
                    ->map(function ($group, $monthYear) {
                        $average = $group->flatMap->feedbackResponses->avg('dimension_value');
                        return [
                            'date' => $monthYear,
                            'average' => $average
                        ];
                    })->values();
        $currentMonthFeedback = Feedback::whereMonth('created_at', $now->month)
                            ->whereYear('created_at', $now->year)
                            ->with('feedbackResponses')
                            ->get()
                            ->flatMap->feedbackResponses
                            ->avg('dimension_value');

        $feedbackBreakdown = FeedbackResponse::with('dimension')
                            ->get()
                            ->groupBy(function($item){
                                return $item->dimension->dimension;
                            })->map(function ($group, $dimension) {
                                $average = $group->avg('dimension_value');
                                return [
                                    'dimension' => $dimension,
                                    'average' => $average
                                ];
                            })->values();
        $feedbackPerActivities = Feedback::with('feedbackResponses', 'ticket', 'ticket.activity')->get()
                                ->groupBy(function($item){
                                    return $item->ticket->activity_id;
                                })
                                ->map(function ($group, $activityId) {
                                    $average = $group->flatMap->feedbackResponses->avg('dimension_value');
                                    $breakdown = $group->flatMap->feedbackResponses->groupBy(fn($response) => $response->dimension->dimension)->map(fn($responses, $dimension) => [
                                        'dimension' => $dimension,
                                        'average' => $responses->avg('dimension_value')
                                    ])->values();
                                    $firstEntry = $group->first();
                                    return [
                                        'activityName' => $firstEntry->ticket->activity->name ?? 'Unknown',
                                        'average' => $average,
                                        'breakdown' => $breakdown
                                    ];
                                })->values();
        $feedbackPerActivitySpecifications = Feedback::with('feedbackResponses', 'ticket', 'ticket.activitySpecification')->get()
                                ->groupBy(function($item){
                                    return $item->ticket->activitySpecification_id;
                                })
                                ->map(function ($group, $activitySpecificationId) {
                                    $average = $group->flatMap->feedbackResponses->avg('dimension_value');
                                    $breakdown = $group->flatMap->feedbackResponses->groupBy(fn($response) => $response->dimension->dimension)->map(fn($responses, $dimension) => [
                                        'dimension' => $dimension,
                                        'average' => $responses->avg('dimension_value')
                                    ])->values();
                                    $firstEntry = $group->first();
                                    return [
                                        'activitySpecificationName' => $firstEntry->ticket->activitySpecification->name ?? 'Unknown',
                                        'average' => $average,
                                        'breakdown' => $breakdown
                                    ];
                                })->values();
        $feedbackPerDepartment = Feedback::with('feedbackResponses', 'ticket', 'ticket.requester')->get()
                                ->groupBy(function($item){
                                    return $item->ticket->requester->office_department_division_id;
                                })
                                ->map(function ($group, $officeDepartmentDivisionId) {
                                    $average = $group->flatMap->feedbackResponses->avg('dimension_value');
                                    $breakdown = $group->flatMap->feedbackResponses->groupBy(fn($response) => $response->dimension->dimension)->map(fn($responses, $dimension) => [
                                        'dimension' => $dimension,
                                        'average' => $responses->avg('dimension_value')
                                    ])->values();

                                    $firstEntry = $group->first();

                                    return [
                                        'officeDepartmentDivisionName' => $firstEntry->ticket->requester->office_department_division->name ?? 'Unknown',
                                        'average' => $average,
                                        'breakdown' => $breakdown
                                    ];
                                })->values();

        return new ServiceSatisfactionResource((object) [
            "FeedbackTrend" => $feedbacks,
            "CurrentMonthServiceSatifaction" => round($currentMonthFeedback, 2),
            "TotalFeedbackCount" => $feedbackCount,
            "ActivitySatisfactionBreakDown" => $feedbackPerActivities,
            "ActivitySpecificationSatisfactionBreakDown" => $feedbackPerActivitySpecifications,
            "DepartmentSatisfactionBreakDown" => $feedbackPerDepartment,
        ]);
    }

    public function generate_userMastlist() {
        // $user = Auth::user();
        $users = User::with('office_department_division', 'account_role')->get();
        $userList = UserResource::collection($users)->resolve();
        $pagedData = collect($userList)->chunk(20)->map(function($chunk){
            return $chunk->values();
        });

        $user = User::find(1); // Replace with actual user retrieval logic (e.g., Auth::user())

        $reportData = [
            'title' => "User Management Report",
            'reportId' => "RPT-0001",
            'dataTitle' => "User Master List",
            'headers' => ["Employee ID", "Fullname", "Department/Designation" ,"Account Role"],
            'sections' =>   $pagedData,
            // 'sections' => [],
            'reportPeriod' => "reportPeriod",
            'genBy' => $user->firstName . ' ' . $user->lastName,
        ];

            return Pdf::loadView('reports.template', [
                'report' => "masterList",
                'reportTitle'  => $reportData['title'],
                'reportId'     => $reportData['reportId'] ?? null,
                'dataTitle'    => $reportData['dataTitle'] ?? null,
                'reportPeriod' => "All Time",
                'sections' => $reportData['sections'],
                'genBy' => $reportData['genBy'],
                'headers'      => $reportData['headers'],
            ])
            ->setPaper('a4', 'portrait')
            ->setOption(['isPhpEnabled' => true])
            ->stream();
    }

    public function generate_ticketMastlist() {
        $user = User::find(1);

        $tickets = Ticket::with('requester', 'responder', 'status', 'priority', 'activity', 'activitySpecification')->get();
        $ticketList = TicketResource::collection($tickets)->resolve();
        $pagedData = collect($ticketList)->chunk(18)->map(function($chunk){
            return $chunk->values();
        });

        $reportData = [
            'title' => "Ticket Management Report",
            'reportId' => "RPT-0002",
            'dataTitle' => "Ticket Master List",
            'headers' => ["Activity Specification", "Asset Number", "Requester", "Status"],
            'sections' =>   $pagedData,
            'reportPeriod' => "reportPeriod",
            'genBy' => $user->firstName . ' ' . $user->lastName,
        ];

        return Pdf::loadView('reports.template', [
                'report' => "ticketMasterList",
                'reportTitle'  => $reportData['title'],
                'reportId'     => $reportData['reportId'] ?? null,
                'dataTitle'    => $reportData['dataTitle'] ?? null,
                'reportPeriod' => "All Time",
                'sections' => $reportData['sections'],
                'genBy' => $reportData['genBy'],
                'headers'      => $reportData['headers'],
            ])
            ->setPaper('a4', 'portrait')
            ->setOption(['isPhpEnabled' => true])
            ->stream();
    }

    public function generate_incident() {
        $user = User::find(1);

        $activities = Activity::withCount('tickets')->get();
        $activitySpecificationsPerActivity = Activity::with('activitySpecifications')->get();
        $activitySpecifications = ActivitySpecifications::with('activity')->withCount('tickets')->get();

        $pagedData = collect($activitySpecifications)->chunk(20)->map(function($chunk){
            return $chunk->values();
        });

        $pageData1 = collect($activities)->chunk(2)->map(function($chunk){
            return $chunk->values();
        });
        $pagedData2 = collect($activitySpecifications)->chunk(20)->map(function($chunk){
            return $chunk->values();
        });

        $reportData = [
            'title' => "Ticket Summary Report",
            'reportId' => "RPT-0003",
            'dataTitle1' => "Ticket Activity Breakdown",
            'dataTitle2' => "Activity Specification Breakdown",
            'headers' => ["Activity Specification", "Ticket Count"],
            'reportPeriod' => "reportPeriod",
            'genBy' => $user->firstName . ' ' . $user->lastName,
        ];



        return Pdf::loadView('reports.template', [
                'report' => "incident",
                'reportTitle'  => $reportData['title'],
                'reportId'     => $reportData['reportId'] ?? null,
                'dataTitle1'    => $reportData['dataTitle1'] ?? null,
                'dataTitle2'    => $reportData['dataTitle2'] ?? null,
                'reportPeriod' => "All Time",
                'row1' => $pageData1,
                'sections' => $pagedData2,
                'genBy' => $reportData['genBy'],
                'headers'      => $reportData['headers'],
            ])
            ->setPaper('a4', 'portrait')
            ->setOption(['isPhpEnabled' => true])
            ->stream();
    }

    public function generate_cancelation(){
        $user = User::find(1);

        $totalTickets = Ticket::count();
        $totalCancelled = Cancellation::count();
        $cancellationPercent = $totalTickets > 0 ? round(($totalCancelled / $totalTickets) * 100, 2) : 0;

        $cancelledTicketsbyActivitySpecification = ActivitySpecifications::withCount(['tickets as cancelled_count' => function($q) {
            $q->whereHas('status', fn($q) => $q->where('name', 'Cancelled'));
        }])->get();

        $pageData = [];
        $pageData = collect($cancelledTicketsbyActivitySpecification)->chunk(20)->map(function($chunk){
            return $chunk->values();
        });

        $reportData = [
            'title' => "Cancellation Report",
            'reportId' => "RPT-005",
            'dataTitle1' => "Cancellation Report Summary",
            'dataTitle2' => "Cancellation Frequency by Activity Specification",
            'headers' => ["Activity Specification", "Ticket Count"],
            'sections' =>   $pageData,
            'reportPeriod' => "reportPeriod",
            'genBy' => $user->firstName . ' ' . $user->lastName,
        ];

        $reportSummary = [
            [
                "label" => "Cancellation Rate",
                "description" => "Percentage of tickets that were cancelled out of the total tickets.",
                "value" => $cancellationPercent . '%'
            ],
            [
                "label" => "Total Cancelled",
                "description" => "Total number of cancelled tickets.",
                "value" => $totalCancelled
            ]
        ];

        return Pdf::loadView('reports.template', [
                'report' => "cancelation",
                'reportTitle'  => $reportData['title'],
                'reportId'     => $reportData['reportId'] ?? null,
                'dataTitle1'    => $reportData['dataTitle1'] ?? null,
                'dataTitle2'    => $reportData['dataTitle2'] ?? null,
                'row1' => $reportSummary,
                'row2' => $reportData['sections'],
                'reportPeriod' => "All Time",
                'sections' => $reportData['sections'],
                'genBy' => $reportData['genBy'],
                'headers'      => $reportData['headers'],
            ])
            ->setPaper('a4', 'portrait')
            ->setOption(['isPhpEnabled' => true])
            ->stream();
    }

    public function generate_ticketVolume(){
        $statuses = ['Open', 'Assigned', 'Responded', 'Resolved', 'Closed', 'Cancelled'];
        $priorities = ['Low', 'Medium', 'High', 'Critical'];
        $user = User::find(1);

        $totalTickets = Ticket::count();
        $statusCount = TicketStatus::withCount('tickets')->get();
        $departmentBreakdown = Office_Department_Division::has('tickets')->withCount(array_merge(
            ['tickets'],
            // Status
            collect($statuses)->mapWithKeys(function($status) {
                return ["tickets as " . strtolower($status) . "_count" => function($q) use ($status) {
                    $q->whereHas('status', fn($q) => $q->where('name', $status));
                }];
            })->toArray(),
            // Priorities
            collect($priorities)->mapWithKeys(function($priority) {
                return ["tickets as " . strtolower($priority) . "_count" => function($q) use ($priority) {
                    $q->whereHas('priority', fn($q) => $q->where('name', $priority));
                }];
            })->toArray()))->get();

        $summary = collect($statusCount)->chunk(2)->map(function($chunk){
            return $chunk->values();
        });
        $section = collect($departmentBreakdown)->chunk(20)->map(function($chunk){
            return $chunk->values();
        });

         $reportData = [
            'title' => "Ticket Volume Report",
            'reportId' => "RPT-005",
            'dataTitle1' => "Ticket Volume Summary",
            'dataTitle2' => "Ticket Volume by Department",
            'headers' => ["Department"],
            'sections' =>   $section,
            'reportPeriod' => "reportPeriod",
            'genBy' => $user->firstName . ' ' . $user->lastName,
        ];

        return Pdf::loadView('reports.template', [
                'report' => "ticketVolume",
                'reportTitle'  => $reportData['title'],
                'reportId'     => $reportData['reportId'] ?? null,
                'dataTitle1'    => $reportData['dataTitle1'] ?? null,
                'dataTitle2'    => $reportData['dataTitle2'] ?? null,
                'row1' => $summary,
                'row2' => $reportData['sections'],
                'reportPeriod' => "All Time",
                'sections' => $reportData['sections'],
                'genBy' => $reportData['genBy'],
                'headers'      => $reportData['headers'],
            ])
            ->setPaper('a4', 'portrait')
            ->setOption(['isPhpEnabled' => true])
            ->stream();
    }

}



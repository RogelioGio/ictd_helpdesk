<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use Broadcast;
use Illuminate\Http\Request;
use App\Http\Requests\AddTicketRequest;
use App\Http\Resources\TicketResource;
use App\Models\Activity;
use App\Models\ActivitySpecifications;
use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use App\Http\Requests\UpdateTicketRequest;
use App\Events\TicketStatusUpdated;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\RecentTickets;
use App\Models\Cancellation;

class TicketController extends Controller
{
public function index(Request $request)
{

    $user = Auth::user();

    // 1. Initialize query
    $query = Ticket::with([
        'activity' => fn($q) => $q->withTrashed(),
        'activitySpecification' => fn($q) => $q->withTrashed(),
        'status',
        'requester',
        'responder',
        'priority'
    ]);

    // 2. GET ROLE FROM URL
    $requestedRole = $request->query('role', $user->role_id ?? 3);

    // 3. APPLY ROLE-BASED FILTERS
    if ($requestedRole === 1) {
        $message_role = "Manager View";
    } elseif ($requestedRole === 2) {
        $query->where('responder_id', $user->id);
        $message_role = "Officer View";
    } else {
        $query->where('requester_id', $user->id);
        $message_role = "User View";
    }

    // 4. HANDLE ARCHIVE STATUS
    if ($request->query('status') === 'archived') {
        $query->onlyTrashed();
        $status_msg = 'Archived';
    } elseif ($request->query('status') === 'all') {
        $query->withTrashed();
        $status_msg = 'All';
    } else {
        $query->withoutTrashed();
        $status_msg = 'Active';
    }

    // 5. SORTING AND EXECUTION
    $tickets = $query->orderBy('status_id', 'asc')
                     ->orderBy('created_at', 'desc')
                     ->get();

    // 6. RETURN VIA RESOURCE WITH APPENDED USER INFO
    return TicketResource::collection($tickets)->additional([
        'success' => true,
        'message' => "{$message_role}: {$status_msg} tickets retrieved.",
        'meta'    => [
            'total' => $tickets->count(),
            'applied_role_id' => $requestedRole,
            // --- APPENDING USER ID FOR ACCURACY ---
            'queried_for_user_id' => $user->id,
            "user_{$user->id}_status" => "Verified"
        ]
    ]);
}
public function search(Request $request)
{
    $searchTerm = $request->query('query', '');

    if (empty($searchTerm)) {
        return Ticket::with(['status', 'requester'])->latest()->paginate(10);
    }

    $results = Ticket::search($searchTerm)
        ->query(function ($query) use ($searchTerm) {
            $query->select('ticket.*')
                // 1. Join the tables manually
                ->leftJoin('ticketstatus', 'ticket.status_id', '=', 'ticketstatus.id')
                ->leftJoin('users as requesters', 'ticket.requester_id', '=', 'requesters.id')

                // 2. Wrap all conditions in a closure to ensure ( ... ) in SQL
                ->where(function ($q) use ($searchTerm) {
                    // Search Ticket Columns
                    $q->where('ticket.ticketId', 'like', "%{$searchTerm}%")
                      ->orWhere('ticket.description', 'like', "%{$searchTerm}%")

                      // 3. Search Status (matches 'OPEN' or 'CLOSED')
                      ->orWhere('ticketstatus.name', 'like', "%{$searchTerm}%")

                      // 4. Search Owner/Requester
                      ->orWhere('requesters.firstName', 'like', "%{$searchTerm}%")
                      ->orWhere('requesters.lastName', 'like', "%{$searchTerm}%")
                      ->orWhereRaw("CONCAT(requesters.firstName, ' ', requesters.lastName) LIKE ?", ["%{$searchTerm}%"]);
                })
                // Eager load for the JSON response
                ->with(['status', 'requester']);
        })
        ->paginate(10);

    return response()->json([
        'success' => true,
        'search_debug' => [
            'term' => $searchTerm,
            'total_matches' => $results->total(),
        ],
        'data' => $results->items(),
        'pagination' => [
            'total' => $results->total(),
            'current_page' => $results->currentPage(),
        ]
    ]);
}
public function recordRecentView($ticketId)
{
    $user = Auth::user(); // Get the full user object to check roles

    // 1. Check if user is logged in
    if ($user) {

        // --- ROLE CHECK FOR TESTING ---
        // If you only want Officers to have a "Recently Viewed" list:
        // if ($user->role !== 'officer') { return; }
        // ------------------------------

        // updateOrCreate checks if this user already viewed THIS ticket.
        RecentTickets::updateOrCreate(
            ['user_id' => $user->id, 'ticket_id' => $ticketId],
            ['updated_at' => now()]
        );

        // 2. Get all recent views for this user, newest first
        $allRecent = RecentTickets::where('user_id', $user->id)
            ->orderBy('updated_at', 'desc')
            ->get();

        // 3. If there are more than 5, delete the older ones
        if ($allRecent->count() > 5) {
            $idsToDelete = $allRecent->slice(5)->pluck('id');
            RecentTickets::whereIn('id', $idsToDelete)->delete();
        }
    }
}
    public function recentCreated()
{
    $user = Auth::user();
    if (!$user) {
        return redirect()->route('login');
    }
    $recentTickets = Ticket::where('requester_id', $user->id)
        ->latest()
        ->limit(5)
        ->get();
    return view('dashboard', compact('recentTickets'));
}

public function store(AddTicketRequest $request)
    {
        $data = $request->validated();
        $user = User::find($data['requester_id']);
        // $user = Auth::user();

        $activityCode = Activity::find($data['activity_id'])->activityCode;
        $activitySpecificationCode = ActivitySpecifications::find($data['activitySpecification_id'])->activitySpecificationCode;
        $officeDepartmentDivisionCode = $user->office_department_division->officeCode;
        $employeeId = $user->employeeID;
        $date= now()->format('Ymd');
        $uid = Str::upper(Str::random(4));

        $ticketId = $activityCode . '-' . $activitySpecificationCode . '-' . $officeDepartmentDivisionCode . '-' . $employeeId . '-' . $date . '-' . $uid;

        $ticket = Ticket::create(array_merge($data, ['ticketId' => $ticketId]));
   

      $ticket->statusHistory()->attach($ticket->status_id, [
    'user_id' => Auth::id(),
]);
        return (new TicketResource($ticket))
            ->additional(['message' => 'Ticket created successfully.'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display the specified resource.
     */
public function show($ticket)
{
    // Include trashed parents so historical tickets don't crash
    $selectedTicket = Ticket::with([
        'activity' => fn($q) => $q->withTrashed(),
        'activitySpecification' => fn($q) => $q->withTrashed(),
        'status', 'priority', 'requester', 'responder', 'feedback'
    ])->where('ticketId', $ticket)->first();

       $this->recordRecentView($selectedTicket->id);

    return new TicketResource($selectedTicket);
}

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTicketRequest $request, Ticket $ticket)
{
    // 1. Get only the data that passed validation (including 'description')
    $data = $request->validated();

    // 2. Perform the update.

    $ticket->update($data);

    broadcast(new TicketStatusUpdated($ticket->load(['activity', 'status', 'requester'])));
    return (new TicketResource($ticket->load(['activity', 'status', 'requester'])))
        ->additional(['message' => 'Ticket updated successfully.']);
}

    /**
     * Remove the specified resource from storage.
     */
   public function destroy(Ticket $ticket)
{
    // Moves the ticket to archive (sets deleted_at)
    $ticket->delete();

    return response()->json([
        'success' => true,
        'message' => 'Ticket moved to archive.'
    ]);
}


    public function patchTicketCriticalLevel(Ticket $ticket, Request $request)
    {
        if (!$ticket) {
            return response()->json([
                'message' => 'Ticket not found.'
            ], 404);
        }

        $ticket->priority_id = $request->priority_id;
        $ticket->save();

        return response()->json([
            'message' => 'Priority level updated successfully.',
            'data' => $ticket
        ], 200);

    }

    public function patchTicketAssignment(Ticket $ticket, Request $request)
    {
            $request->validate([
            'assigned_to' => 'required|array',
            'assigned_to.*' => 'exists:users,id'
        ]);
        if (!$ticket) {
            return response()->json([
                'message' => 'Ticket not found.'
            ], 404);
        }

        $currentAssignedIds = $ticket->responder->pluck('id')->toArray();
        sort($currentAssignedIds);

        $newAssignedIds = $request->assigned_to;
        sort($newAssignedIds);

        if ($currentAssignedIds === $newAssignedIds) {
            return response()->json([
                'message' => 'No changes in assignment. The ticket is already assigned to the specified users.',
                'data' => new TicketResource($ticket->load('responder'))
            ], 200);
        }

        $ticket->responder()->sync($request->assigned_to);
        $ticket->status_id = 2;
        $ticket->assignementDate = now();
        $ticket->save();


        //status pivot !
       $ticket->statusHistory()->attach($ticket->status_id, [
    'user_id' => Auth::id(),
]);
        return response()->json([
            'message' => 'Ticket assignment updated successfully.',
            'data' => new TicketResource($ticket->load('responder'))
        ], 200);


    }

    public function bulkDelete(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:ticket,id'
        ]);

        Ticket::whereIn('id', $request->ids)->delete();

        return response()->json([
            'success' => true,
            'message' => 'Tickets deleted successfully.',
            'total' => count($request->ids),

        ]);

    }

    public function bulkRestore(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:ticket,id'
        ]);

        $ticketsToRestore = Ticket::withTrashed()->whereIn('id', $request->ids);

        $count = $ticketsToRestore->count();

        if ($count === 0) {
            return response()->json([
                'success' => false,
                'message' => 'No archived tickets found for the provided IDs.'
            ], 404);
        }

        $ticketsToRestore->restore();

        return response()->json([
            'success' => true,
            'message' => 'Tickets restored successfully.',
            'total' => $count
        ]);


    }

public function patchTicketResponded(Ticket $ticket, Request $request)
{
    $ticket->status_id = 3;
    $ticket->respondedDate = now();
    $ticket->save();

    $ticket->statusHistory()->attach($ticket->status_id, [
    'user_id' => Auth::id(),
    ]);

    return response()->json([
        'message' => 'Ticket response updated successfully.',

        'data' => new TicketResource($ticket->load('status'))
    ], 200);
}

    public function patchTicketResolved(Ticket $ticket, Request $request)
    {
            $request->validate([
            'findings' => 'required|string',
            'resolution' => 'nullable|string',
        ]);

        if (!$ticket) {
            return response()->json([
                'message' => 'Ticket not found.'
            ], 404);
        } else if ($ticket->status_id !== 3) {
            return response()->json([
                'message' => 'Only tickets with status "Responded" can be marked as resolved.'
            ], 400);
        }

        $ticket->findings = $request->findings;
        $ticket->resolution = $request->resolution;


        $ticket->status_id = 4; // Resolved
        $ticket->save();

$ticket->statusHistory()->attach($ticket->status_id, [
    'user_id' => Auth::id(),
]);
    
        return response()->json([
            'message' => 'Ticket response updated successfully.',
            'data' => new TicketResource($ticket->load('status'))
        ], 200);
    }

  public function closeTicket(Ticket $ticket, Request $request)
{
    // $request->validate([
    //     'resolution' => 'required|string',
    // ]);

    // $ticket->resolution = $request->resolution;
    $ticket->status_id = 5; // Closed
    $ticket->dateClosed = now();
    $ticket->save();

    return response()->json([
        'success' => true,
        'message' => 'Ticket closed successfully.',
        'data' => new TicketResource($ticket->load('status'))
    ], 200);
}
public function cancelTicket(Ticket $ticket, Request $request)
{
    $user = Auth::user();       

    // 1. Authorization Guard
    if (!$user || (int)$user->account_role_id !== 5) {
        return response()->json([
            'success' => false,
            'message' => 'Unauthorized. Only managers can cancel tickets.'
        ], 403);
    }

    
    if ((int)$ticket->status_id === 6) {
        return response()->json([
            'success' => false,
            'message' => 'This ticket is already cancelled.'
        ], 400);
    }

   
    $request->validate([
        'cancel_reason_id' => 'required',
        'custom_reason'    => 'required_if:cancel_reason_id,other|nullable|string|max:1000',
    ]);

  
    Cancellation::create([
        'ticket_id'        => $ticket->id,
        'cancelled_by'     => $user->id,
        'cancel_reason_id' => $request->cancel_reason_id === 'other' ? null : $request->cancel_reason_id,
        'custom_reason'    => $request->custom_reason,
        'cancelled_at'     => now(),
    ]);

    $ticket->status_id = 6; 
    $ticket->save();

  $ticket->statusHistory()->attach($ticket->status_id, [
    'user_id' => Auth::id(),
]);
    
    return (new TicketResource($ticket->load(['status', 'cancellation'])))
        ->additional([
            'success' => true, 
            'message' => 'Ticket successfully cancelled by ' . $user->firstName
        ])
        ->response()
        ->setStatusCode(200);
}
public function getStatsTicket()
{
    return response()->json([
        'open'      => Ticket::where('status_id', 1)->count(),
        'assigned'  => Ticket::where('status_id', 2)->count(),
        'responded' => Ticket::where('status_id', 3)->count(),
        'closed'    => Ticket::where('status_id', 4)->count(),
        'archived'  => Ticket::onlyTrashed()->count(),
    ]);
}

public function testTicketReport()
{
    // Fetch the data first
    $entries = Ticket::with('activity')->get();
    $totalTickets = $entries->count();
    $resolvedTickets = $entries->where('status_id', 3)->count();
    $openTickets = $entries->where('status_id', 1)->count();
    $closedTickets = $entries->where('status_id', 4)->count();


    // Use the absolute path if the short alias 'Pdf' is failing
    $pdf = Pdf::loadView('reports.template', ['entries' => $entries, 'totalTickets' => $totalTickets, 'resolvedTickets' => $resolvedTickets, 'openTickets' => $openTickets, 'closedTickets' => $closedTickets]);

    return $pdf->stream('ticket_report.pdf');
}

// public function generateSummaryReport(Request $request)
// {
//     $query = Ticket::query()->with(['requester.office_department_division', 'status', 'priority']);

// if ($request->status_filter) {
//         $query->where('status_id', $request->status_filter);
//     }
    
//     // ... filtering logic (same as before) ...
//     $entries = $query->get();

//     // 1. Define your dynamic headers
//     $headers = ['Department', 'Open', 'Assigned', 'Responded', 'Resolved', 'Closed', 'Cancelled', 'Total'];

//     // 2. Prepare your dynamic rows
//     $rows = $entries->groupBy(fn($t) => $t->requester->office_department_division->name ?? 'Unassigned')
//         ->map(fn($dept) => [
//             $dept->where('status_id', 1)->count(),
//             $dept->where('status_id', 2)->count(),
//             $dept->where('status_id', 3)->count(),
//             $dept->where('status_id', 4)->count(),
//             $dept->where('status_id', 5)->count(),
//             $dept->where('status_id', 6)->count(),
//             $dept->count(),
//         ]);

//     $data = [
//         'reportTitle'    => 'DEPARTMENT SUMMARY REPORT',
//         'reportPeriod'   => $request->filter_type ?? 'All Time',
//         'headers'        => $headers,
//         'rows'           => $rows,
//         'totalTickets'   => $entries->count(),
//         'resolvedTickets'=> $entries->where('status_id', 4)->count(),
//         'openTickets'    => $entries->where('status_id', 1)->count(),
//         'closedTickets'  => $entries->where('status_id', 5)->count(),
//     ];

//     return Pdf::loadView('reports.template', $data)
//               ->setPaper('a4')
//               ->stream();
// }

// // Helper to show what was filtered on the PDF header
// private function getFilterLabel($id) {
//     $labels = [1 => 'Open', 2 => 'Assigned', 3 => 'Responded', 4 => 'Resolved', 5 => 'Closed', 6 => 'Cancelled'];
//     return $labels[$id] ?? 'All Tickets';
// }

}

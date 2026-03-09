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



class TicketController extends Controller
{
    /**
     * Display a listing of the resource.
     */
   public function index(Request $request)
{
    // Start with the basic relationships to prevent 'null' property crashes
    $query = Ticket::with([
        'activity' => fn($q) => $q->withTrashed(),
        'activitySpecification' => fn($q) => $q->withTrashed(),
        'status',
        'requester',
        'responder',
        'priority'
    ]);

    // Handle different views based on the URL: ?status=archived or ?status=all
    if ($request->query('status') === 'archived') {
        $query->onlyTrashed();
        $message = 'Archived tickets retrieved.';
    } elseif ($request->query('status') === 'all') {
        $query->withTrashed();
        $message = 'All tickets (including archived) retrieved.';
    } else {
        $query->withoutTrashed(); // Default: only show active tickets
        $message = 'Active tickets retrieved.';
    }

    $tickets = $query->orderBy('status_id', 'asc')
                 ->orderBy('created_at', 'desc')
                 ->get();

    return TicketResource::collection($tickets)->additional([
        'success' => true,
        'message' => $message,
        'meta'    => ['total' => $tickets->count()]
    ]);
}

public function search(Request $request)
{
    $searchTerm = $request->query('query', '');

    $query = Ticket::query()
        // Join all necessary tables
        ->leftJoin('ticketstatus', 'ticket.status_id', '=', 'ticketstatus.id')
        ->leftJoin('activity', 'ticket.activity_id', '=', 'activity.id')
        ->leftJoin('users as requesters', 'ticket.requester_id', '=', 'requesters.id')
        ->leftJoin('office_department_division', 'requesters.office_department_division_id', '=', 'office_department_division.id')
        ->select([
            'ticket.*',
            'ticketstatus.name as status_name',
            'office_department_division.name as office_name',
            // --- ADDED THIS LINE ---
            \DB::raw("CONCAT(requesters.firstName, ' ', requesters.lastName) as requester_name")
        ]);

    if (!empty($searchTerm)) {
        $query->where(function ($q) use ($searchTerm) {
            $q->where('ticket.ticketId', 'like', "%{$searchTerm}%")
              ->orWhere('ticket.description', 'like', "%{$searchTerm}%")
              ->orWhere('ticket.assetSerialNumber', 'like', "%{$searchTerm}%")
              ->orWhere('ticket.findings', 'like', "%{$searchTerm}%")
              ->orWhere('ticket.resolution', 'like', "%{$searchTerm}%")

              ->orWhere('ticketstatus.name', 'like', "%{$searchTerm}%")
              ->orWhere('requesters.firstName', 'like', "%{$searchTerm}%")
              ->orWhere('requesters.lastName', 'like', "%{$searchTerm}%")
              ->orWhere('office_department_division.name', 'like', "%{$searchTerm}%");
        });
    }

    return $query->orderBy('ticket.created_at', 'desc')->paginate(10);
}

    /**
     * Store a newly created resource in storage.
     */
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
        'status', 'priority', 'requester', 'responder'
    ])->where('ticketId', $ticket)->first();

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

        broadcast(new TicketResource($ticket->load('status','responder')));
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


    return response()->json([
        'message' => 'Ticket response updated successfully.',

        'data' => new TicketResource($ticket->load('status'))
    ], 200);
}

public function patchTicketResolved(Ticket $ticket, Request $request)
{
        // $request->validate([
    //     'findings' => 'required|string',
    //     'resolution' => 'nullable|string',
    // ]);

    // $ticket->findings = $request->findings;
    // $ticket->resolution = $request->resolution;
    // Commented for now

        $ticket->status_id = 4; // Resolved
        $ticket->save();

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

}

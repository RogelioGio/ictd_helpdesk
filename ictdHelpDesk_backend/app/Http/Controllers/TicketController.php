<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use Illuminate\Http\Request;
use App\Http\Requests\AddTicketRequest;
use App\Http\Resources\TicketResource;
use App\Models\Activity;
use App\Models\ActivitySpecifications;
use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use App\Http\Requests\UpdateTicketRequest;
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
        'requester'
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
public function show($ticketId)
{
    // Include trashed parents so historical tickets don't crash
    $selectedTicket = Ticket::with([
        'activity' => fn($q) => $q->withTrashed(),
        'activitySpecification' => fn($q) => $q->withTrashed(),
        'status', 'priority', 'requester', 'responder'
    ])->where('ticketId', $ticketId)->firstOrFail();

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
    // This triggers the 'booted' static::updating hook in your Ticket model
    $ticket->update($data);

    // 3. Return the resource so the frontend gets the fresh data (like the formatted date)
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
}

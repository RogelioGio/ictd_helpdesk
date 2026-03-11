<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\RequestAssignment;
use App\Http\Resources\TicketResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AssignmentController extends Controller
{
    /**
     * Technician requests a ticket.
     * Logic: Save to 'requestassignment' table.
     */
    public function requestAssignment(Request $request, Ticket $ticket)
    {
        $userId = Auth::id();

        // Only Open tickets (status 1) can be requested
        if ((int)$ticket->status_id !== 1) {
            return response()->json(['message' => 'Ticket is no longer open.'], 422);
        }

        // Prevent duplicate requests
        $exists = RequestAssignment::where('ticket_id', $ticket->id)
            ->where('user_id', $userId)
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'You have already applied.'], 422);
        }

        RequestAssignment::create([
            'ticket_id' => $ticket->id,
            'user_id'   => $userId,
        ]);

        return response()->json(['message' => 'Application submitted successfully.']);
    }

    /**
     * Manager accepts a request.
     * Logic: Moves user to 'ticketassignment' pivot and PURGES requests.
     */
    public function accept(Request $request, $id)
    {
        // Manager role check
        if ((int)Auth::user()->account_role_id !== 5) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // 1. Find the application
        $application = RequestAssignment::findOrFail($id);
        $ticket = $application->ticket;

        // 2. Assign to Pivot Table (ticketassignment)
        // syncWithoutDetaching ensures we don't overwrite existing responders if any
        $ticket->responder()->syncWithoutDetaching([$application->user_id]);

        // 3. Update Ticket status and assignementDate
        $ticket->update([
            'status_id'       => 2, // Assigned
            'assignementDate' => now(),
        ]);

        // 4. Force Delete ALL requests for this ticket ID (Cleanup)
        RequestAssignment::where('ticket_id', $ticket->id)->forceDelete();

        return (new TicketResource($ticket->load('responder')))
            ->additional(['message' => 'Technician assigned. Requests purged.']);
    }

    /**
     * Manager rejects a specific request.
     */
    public function reject(Request $request, $id)
    {
        if ((int)Auth::user()->account_role_id !== 5) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $application = RequestAssignment::findOrFail($id);
        $application->forceDelete();

        return response()->json(['message' => 'Request rejected and removed.']);
    }
}
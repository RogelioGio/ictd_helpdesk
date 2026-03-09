<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AssignmentController extends Controller
{
    /**
     * User requests to assign a ticket to themselves.
     */
    public function assignToMe(Request $request, Ticket $ticket)
    {
        if ($ticket->status->name !== 'Open') {
            return response()->json([
                'error' => 'Invalid State',
                'message' => "This ticket cannot be assigned because its current status is: {$ticket->status->name}."
            ], 422);
        }

        if (empty($ticket->priority_id)) {
            return response()->json([
                'error' => 'Missing Data',
                'message' => 'This ticket requires a relevance value before it can be assigned.'
            ], 422);
        }

        $ticket->update([
            'assigned_to' => Auth::id(),
            'status_id'   => Ticket::STATUS_HIERARCHY['Assigned'], 
            'assigned_at' => now(),
        ]);

        return response()->json([
            'message' => 'Ticket successfully assigned to you.',
            'ticket'  => $ticket->load(['assignee', 'status'])
        ]);
    }

    
    public function accept(Request $request, Ticket $ticket)
    {
        

        if (!Auth::user()->is_manager) {
            return response()->json(['error' => 'Only managers can accept tickets.'], 403);
        }

        $ticket->update([
            'status_id' => Ticket::STATUS_HIERARCHY['Assigned'],
            // You could add 'approved_at' => now() if you have that column
        ]);

        return response()->json([
            'message' => 'Ticket assignment approved.',
            'ticket'  => $ticket->load(['assignee', 'status'])
        ]);
    }



    public function reject(Request $request, Ticket $ticket)
{
    // The model's booted() method will now allow this because Auth::user() is a Manager
    $ticket->update([
        'status_id'   => Ticket::STATUS_HIERARCHY['Open'], 
        'assigned_to' => null,
    ]);

    return response()->json(['message' => 'Ticket rejected and reset to Open.']);
}

}
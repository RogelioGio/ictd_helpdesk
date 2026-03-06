<?php
namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\User;
use App\Events\TicketUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
class AssignmentController extends Controller
{
    public function assignTome(Request $request, Ticket $ticket)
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

    // 3. Proceed with Assignment
    // You might need to update the status_id instead of 'status' 
    // depending on how your database is structured
    $ticket->update([
        'assigned_to' => Auth::id(),
        'status_id' => 2, // Assuming 2 is the ID for 'Assigned' in your statuses table
        'assigned_at' => now(),
    ]);

    return response()->json([
        'message' => 'Ticket successfully assigned to you.',
        'ticket' => $ticket->load(['assignee', 'status'])
    ]);
}
}
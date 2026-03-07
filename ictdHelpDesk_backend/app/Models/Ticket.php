<?php

namespace App\Models;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\ValidationException;

class Ticket extends Model
{
    use softDeletes; // Enables the deleted_at column functionality
    protected $table = "ticket";

    // Define the hierarchy based on the names in your TicketStatus table
    protected const STATUS_HIERARCHY = [
        'Open'      => 1,
        'Assigned'  => 2,
        'Responded' => 3,
        'Closed'    => 5,
    ];
protected $casts = [
    'assignementDate' => 'datetime',
    'respondedDate'  => 'datetime',
];
    protected $fillable = [
        'ticketId',
        'activity_id',
        'activitySpecification_id',
        'assetSerialNumber',
        'status_id',
        'priority_id',
        'responder_id',
        'requester_id',
        'assignmentDate',
        'findings',
        'resolution',
        'dateClosed',
        'description',

        // Add migration and create an descriptions
    ];



    protected static function booted()
    {
        static::updating(function ($ticket) {
            // Check if the status_id is being changed
            if ($ticket->isDirty('status_id')) {


                $oldStatusName = TicketStatus::find($ticket->getOriginal('status_id'))?->name;
                $newStatusName = TicketStatus::find($ticket->status_id)?->name;

                $hierarchy = self::STATUS_HIERARCHY;

                // Validate if both names exist in our hierarchy map
                if (isset($hierarchy[$oldStatusName], $hierarchy[$newStatusName])) {
                    $oldRank = $hierarchy[$oldStatusName];
                    $newRank = $hierarchy[$newStatusName];


                    if ($newRank < $oldRank) {
                        throw ValidationException::withMessages([
                            'status_id' => [
                                "Status cannot be moved backward from '{$oldStatusName}' to '{$newStatusName}'."
                            ]
                        ]);
                    }
                }
            }
        });
    }

    public function activity(){
        return $this->belongsTo(Activity::class, 'activity_id', 'id');
    }

    public function activitySpecification(){
        return $this->belongsTo(ActivitySpecifications::class, 'activitySpecification_id', 'id');
    }

    public function status(){
        return $this->belongsTo(TicketStatus::class, 'status_id', 'id');
    }

    public function priority(){
        return $this->belongsTo(TicketRelevance::class, 'priority_id', 'id');
    }

    public function responder(){
        return $this->belongsToMany(User::class, 'ticketassignment', 'ticket_id', 'user_id');
    }

    public function requester(){
        return $this->belongsTo(User::class, 'requester_id', 'id');
    }
}

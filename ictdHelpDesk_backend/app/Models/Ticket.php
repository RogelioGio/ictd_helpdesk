<?php

namespace App\Models;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\ValidationException;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Laravel\Scout\Searchable;
class Ticket extends Model
{
    use softDeletes,Searchable; // Enables the deleted_at column functionality
    protected $table = "ticket";
    protected $primaryKey = 'ticketId';

    public $incrementing = false;
    protected $keyType = 'string';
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

public function getScoutKey(): mixed
    {
        return $this->ticketId;
    }

    /**
     * 2. Tell Scout the name of the key column.
     */
    public function getScoutKeyName(): mixed
    {
        return 'ticketId';
    }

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
public function toSearchableArray(): array
{
    return [
        'id'                => (int) $this->id,
        'ticketId'          => $this->ticketId,
        'description'       => $this->description,
        'assetSerialNumber' => $this->assetSerialNumber,
        // THIS IS WHY "OPEN" WILL NOW WORK:
        'status_name'       => $this->status->name ?? '', 
        'requester_name'    => $this->requester->firstName ?? '',
        'requester_last'    => $this->requester->lastName ?? '',
    ];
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

    public function audits(): MorphMany
    {
        return $this->morphMany(Audit::class, 'auditable');
    }

    public function assignee()
{
    // This links the 'assigned_to' column to the User model
    return $this->belongsTo(User::class, 'assigned_to');
}
}

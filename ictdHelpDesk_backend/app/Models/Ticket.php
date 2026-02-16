<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    protected $table = "ticket";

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
    ];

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
        return $this->belongsTo(User::class, 'responder_id', 'id');
    }

    public function requester(){
        return $this->belongsTo(User::class, 'requester_id', 'id');
    }
}

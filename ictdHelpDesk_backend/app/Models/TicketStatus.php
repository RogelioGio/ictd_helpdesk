<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TicketStatus extends Model
{
    protected $table = "ticketstatus";
 
    protected $fillable = [
        'name',
        'description',
    ];

    // TODO: Add relationships to other models if necessary
}

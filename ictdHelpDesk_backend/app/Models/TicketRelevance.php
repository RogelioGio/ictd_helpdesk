<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TicketRelevance extends Model
{
    protected $table = "ticketrelevance";

    protected $fillable = [
        'relevanceCode',
        'name',
        'description',
    ];

    // TODO: Add relationships to other models if necessary
}

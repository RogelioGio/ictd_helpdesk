<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AccountRoles extends Model
{
    protected $table = "accountroles";

    protected $fillable = [
        'name',
        'description',
    ];
    
    // TODO: Add relationships to other models if necessary
}

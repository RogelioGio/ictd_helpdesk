<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Office_Department_Division extends Model
{
    protected $table = "office_department_division";

    protected $fillable = [
        'officeCode',
        'name',
        'description',
    ];
    
    // TODO: Add relationships to other models if necessary
}

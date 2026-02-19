<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \Illuminate\Database\Eloquent\Factories\HasFactory;
class Office_Department_Division extends Model
{
    use HasFactory;
    protected $table = "office_department_division";

    protected $fillable = [
        'officeCode',
        'name',
        'description',
    ];

    protected static function newFactory()
{
    return \Database\Factories\Office_Department_DivisionFactory::new();
}// TODO: Add relationships to other models if necessary
}
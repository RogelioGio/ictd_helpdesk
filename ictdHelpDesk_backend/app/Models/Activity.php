<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
class Activity extends Model
{

//use SoftDeletes;
    protected $table = "activity";

    protected $fillable = [
        'activityCode',
        'name',
        'description',
    ];

    public function activitySpecifications(){
        return $this->hasMany(ActivitySpecifications::class, 'activity_id', 'id');
    }

    // TODO: Add relationships to other models if necessary
}

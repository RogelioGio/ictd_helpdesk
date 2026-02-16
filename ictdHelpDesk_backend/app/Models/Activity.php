<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Activity extends Model
{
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

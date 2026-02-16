<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivitySpecifications extends Model
{
    protected $table = "activityspecifications";

    protected $fillable = [
        'activitySpecificationCode',
        'name',
        'description',
        'activity_id',
    ];


    public function activity(){
        return $this->belongsTo(Activity::class, 'activity_id', 'id');
    }
}

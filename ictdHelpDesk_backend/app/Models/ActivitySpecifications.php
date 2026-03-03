<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
class ActivitySpecifications extends Model
{
    use SoftDeletes;
    protected $table = "activityspecification";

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

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\MorphMany;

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

    public function audits(): MorphMany
{
    return $this->morphMany(Audit::class, 'auditable');
}

}

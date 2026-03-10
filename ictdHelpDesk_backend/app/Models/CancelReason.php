<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CancelReason extends Model
{
    public function cancellations()
    {
        return $this->hasMany(Cancellation::class, 'cancel_reason_id');
    }
}
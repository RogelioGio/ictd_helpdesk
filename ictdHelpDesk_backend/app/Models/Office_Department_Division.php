<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use \Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

use Illuminate\Database\Eloquent\Relations\MorphMany;
class Office_Department_Division extends Model
{
    use HasFactory, SoftDeletes;

    protected $touches = ['users'];


    protected $table = "office_department_division";

    protected $fillable = [
        'officeCode',
        'name',
        'description',
    ];

    protected static function newFactory()
    {
        return \Database\Factories\Office_Department_DivisionFactory::new();
    }

    public function users()
    {
        return $this->hasMany(User::class, 'office_department_division_id', 'id');
    }

    public function audits(): MorphMany
    {
        return $this->morphMany(Audit::class, 'auditable');
    }
}

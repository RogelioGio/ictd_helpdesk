<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class AccountRoles extends Model
{
    use HasFactory, SoftDeletes;
    protected $table = "accountroles";

    protected $fillable = [
        'name',
        'description',
    ];
    
      protected static function newFactory()
{
    return \Database\Factories\AccountRolesFactory::new();
}  // TODO: Add relationships to other models if necessary
}

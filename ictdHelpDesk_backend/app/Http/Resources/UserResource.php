<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'employeeID' => $this->employeeID,
            'firstName' => $this->firstName,
            'lastName' => $this->lastName,
            'fullName' => $this->firstName . ' ' . $this->lastName,
            'username' => $this->username,
            'email' => $this->email,
            'designation' => $this->designation,
            
            // Transform the Department Relationship
            'department' => [
                'id' => $this->office_department_division_id,
                'name' => $this->office_department_division->name ?? 'N/A',
            ],
            
            // Transform the Role Relationship
            'role' => [
                'id' => $this->account_role_id,
                'name' => $this->account_role->role_name ?? 'N/A',
            ],

            // Soft Delete Status
            'is_deleted' => $this->trashed(),
            'deleted_at' => $this->deleted_at ? $this->deleted_at->format('Y-m-d H:i:s') : null,
            'created_at' => $this->created_at->format('Y-m-d'),
        ];
    }
}
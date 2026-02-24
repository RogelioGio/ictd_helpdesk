<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
public function toArray($request): array
{
  
    $isSingleView = $request->routeIs('users.show');

    return [
        'id'          => $this->id,
        'employeeID'  => $this->employeeID,
        'fullName'    => trim($this->firstName . ' ' . $this->lastName),
        'email'       => $this->email,
        // 'status'      => $this->trashed() ? 'inactive' : 'active',

        'role' => $this->when($isSingleView, 
            [
                'id'   => $this->account_role?->id,
                'name' => $this->account_role?->name,
            ], 
            $this->account_role?->name 
        ),

        'firstName'   => $this->when($isSingleView, $this->firstName),
        'lastName'    => $this->when($isSingleView, $this->lastName),
        'username'    => $this->when($isSingleView, $this->username),
        'designation' => $this->designation,
        
        'department'  => $this->when($isSingleView, [
            'id'   => $this->office_department_division?->id,
            'name' => $this->office_department_division?->name,
        ]),

        // 'createdAt'   => $this->when($isSingleView, $this->created_at?->format('Y-m-d\TH:i:s\Z')),
        // 'updatedAt'   => $this->when($isSingleView, $this->updated_at?->format('Y-m-d\TH:i:s\Z')),
    ];

    
}
    public function with($request): array
    {
        return [
            'success' => true,
        ];
    }

}
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
                'id' => $this->id,
                'activity' => [
                    'id' => $this->activity_id ? $this->activity_id : 'N/A',
                    'name' => $this->activity->name ? $this->activity->name : 'N/A',
                ],
                'activitySpecification' => [
                    'id' => $this->activitySpecification_id ? $this->activitySpecification_id : 'N/A',
                    'name' => $this->activitySpecification ? $this->activitySpecification->name : 'N/A'
                ],
                'requester' => [
                    'id' => $this->requester_id ? $this->requester_id : 'N/A',
                    'name' => $this->requester ? $this->requester->firstName . ' ' . $this->requester->lastName : 'N/A',
                    'office_department_division' => [
                        'id' => $this->requester && $this->requester->office_department_division ? $this->requester->office_department_division->id : 'N/A',
                        'name' => $this->requester && $this->requester->office_department_division ? $this->requester->office_department_division->name : 'N/A',
                        'officeCode' => $this->requester && $this->requester->office_department_division ? $this->requester->office_department_division->officeCode : 'N/A',
                    ]
                ],
                'priority' => [
                    'id' => $this->priority_id ? $this->priority_id : 'N/A',
                    'name' => $this->priority ? $this->priority->name : 'Not Assigned',
                ],
                'assignment' => $this->responder && $this->responder->count() > 0 ? $this->responder->map(function($responder) {
                    return [
                        'id' => $responder->id,
                        'name' => $responder->firstName . ' ' . $responder->lastName,
                    ];
                }) : 'Not Assigned',
                'status' => [
                    'id' => $this->status_id ? $this->status_id : 'N/A',
                    'name' => $this->status ? $this->status->name : 'N/A',
                ],
                'description' => $this->description,
                'created_at' => $this->created_at
        ];
    }
}

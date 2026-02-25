<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

public function rules(): array
{
    
    $userId = $this->route('user') ?? $this->route('id');

    return [
<<<<<<< HEAD
        'employeeID'  => ['sometimes', 'string', Rule::unique('users')->ignore($userId)],
        'firstName'   => 'sometimes|string|max:50',
        'lastName'    => 'sometimes|string|max:50',
        'username'    => ['sometimes', 'string', Rule::unique('users')->ignore($userId)],
        'email'       => ['sometimes', 'email', Rule::unique('users')->ignore($userId)],
        'password'    => 'sometimes|nullable|string|min:8', 
        'designation' => 'nullable|string',
        'office_department_division_id' => 'sometimes|exists:office_department_division,id',
        'account_role_id'               => 'sometimes|exists:accountroles,id',
=======
        'employeeID' => [
            'sometimes', 
            'integer', 
            'digits_between:1,7', // Better than max:7 for an ID
            Rule::unique('users', 'employeeID')->ignore($userId)
        ],
        'firstName' => 'sometimes|required|string|max:255',
        'lastName'  => 'sometimes|required|string|max:255',
        'email'     => [
            'sometimes',
            'required',
            'email',
            Rule::unique('users', 'email')->ignore($userId)
        ],
        'account_role_id' => [
            'sometimes',
            'required',
            Rule::exists('accountroles', 'id')->whereNull('deleted_at'),
        ],
        'office_department_division_id' => [
            'sometimes',
            'required',
            Rule::exists('office_department_division', 'id')->whereNull('deleted_at')
        ],
>>>>>>> 2e660f4cb61894a43b345c2786b4229718c562b6
    ];
}

}
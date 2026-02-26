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
        'employeeID'  => ['sometimes', 'string', Rule::unique('users')->ignore($userId)],
        'firstName'   => 'sometimes|string|max:50',
        // MiddleName
        'lastName'    => 'sometimes|string|max:50',
        'username'    => ['sometimes', 'string', Rule::unique('users')->ignore($userId)],
        'email'       => ['sometimes', 'email', Rule::unique('users')->ignore($userId)],
        'password'    => 'sometimes|nullable|string|min:8', //Optional
        'designation' => 'nullable|string',
        'office_department_division_id' => 'sometimes|exists:office_department_division,id',
        'account_role_id'               => 'sometimes|exists:accountroles,id',
    ];
}

}
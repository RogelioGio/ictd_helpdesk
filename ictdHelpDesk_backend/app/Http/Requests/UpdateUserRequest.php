<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    
    public function rules(): array
    {

    $userId = $this->route('id');

       return [
            'employeeID' => 'required|string|unique:users,employeeID,' . $userId,
            'firstName'  => 'required|string|max:255',
            'lastName'   => 'required|string|max:255',
            'username'   => 'required|string|unique:users,username,' . $userId,
            'email'      => 'required|email|unique:users,email,' . $userId,
            'password'   => 'nullable|string|min:8', // Optional on update
            'designation' => 'nullable|string',
            'office_department_division_id' => 'required|exists:office_department_divisions,id',
            'account_role_id' => 'required|exists:account_roles,id',
        ];

    }
}


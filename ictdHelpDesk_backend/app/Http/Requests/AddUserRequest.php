<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AddUserRequest extends FormRequest
{
  
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'employeeID' => 'required|string|unique:users,employeeID',
            'firstName'  => 'required|string|max:255',
            'lastName'   => 'required|string|max:255',
            'username'   => 'required|string|unique:users,username',
            'email'      => 'required|email|unique:users,email',
            'password'   => 'required|string|min:8',
            'designation' => 'nullable|string',
            'office_department_division_id' => 'required|exists:office_department_division,id',
            'account_role_id' => 'required|exists:accountroles,id',
        ];

    }
}

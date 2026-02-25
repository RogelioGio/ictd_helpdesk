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
    ];
}

}
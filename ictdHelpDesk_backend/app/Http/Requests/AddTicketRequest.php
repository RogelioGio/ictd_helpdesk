<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AddTicketRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            //Must be reviewed for tickets
            "activity_id"=> "required|string|max:255",
            "activitySpecification_id"=> "required|string|max:255",
            "assetSerialNumber"=> "required|string|max:255",
            "status_id"=> "required|string|max:255",
            "requester_id"=> "required|max:255",
            "description"=> "required|string|max:255",
        ];
    }
}

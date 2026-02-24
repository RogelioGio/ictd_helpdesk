<?php

namespace App\Http\Controllers;

use App\Models\OfficeDepartmentDivision;
use App\Http\Requests\AddOfficeRequest;
use App\Http\Resources\OfficeResource; // Import the Resource
use Illuminate\Http\Request;

class OfficeDepartmentController extends Controller
{
    public function index()
    {
        $offices = OfficeDepartmentDivision::withTrashed()->get();
        // Return as a collection
        return OfficeResource::collection($offices);
    }

    public function store(AddOfficeRequest $request)
    {
        $data = $request->validated();
        $office = OfficeDepartmentDivision::create($data);

        return response()->json([
            'status' => 'success',
            'message' => 'Created successfully',
            'data'   => new OfficeResource($office) // Wrap in Resource
        ], 201);
    }

    public function show($id)
    {
        $office = OfficeDepartmentDivision::withTrashed()->findOrFail($id);
        // Return single resource
        return new OfficeResource($office);
    }

    public function update(Request $request, $id)
    {
        $office = OfficeDepartmentDivision::findOrFail($id);

        $data = $request->validate([
            'officeCode'  => 'sometimes|required|string|unique:office_department_division,officeCode,' . $id,
            'name'        => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $office->update($data);

        return response()->json([
            'status' => 'success',
            'message' => 'Updated successfully',
            'data'   => new OfficeResource($office) // Wrap in Resource
        ]);
    }

    public function destroy($id)
    {
        $office = OfficeDepartmentDivision::findOrFail($id);
        $office->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Office archived successfully'
        ]);
    }

    public function restore($id)
    {
        $office = OfficeDepartmentDivision::withTrashed()->findOrFail($id);
        $office->restore();

        return response()->json([
            'status' => 'success',
            'message' => 'Office restored successfully',
            'data'   => new OfficeResource($office)
        ]);
    }

    public function force(Request $request, $id)
    {
        $office = OfficeDepartmentDivision::withTrashed()->findOrFail($id);
        $office->forceDelete();

        return response()->json([
            'status' => 'success',
            'message' => 'Office permanently deleted successfully'
        ]);
    }
}
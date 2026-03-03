<?php

namespace App\Http\Controllers;

use App\Models\ActivitySpecifications;
use App\Http\Resources\ActivitySpecificationResource;
use Illuminate\Http\Request;
use App\Http\Requests\AddActivitySpecification;
use App\Http\Requests\UpdateActivity;

class ActivitySpecificationController extends Controller
{
    
  

    public function store(AddActivitySpecification $request)
    {
        $data = $request->validated();
        $specification = ActivitySpecifications::create($data);

        return (new ActivitySpecificationResource($specification))
            ->additional(['message' => 'Activity Specification created successfully.'])
            ->response()
            ->setStatusCode(201);
        
    }
  public function index(Request $request)
{

    $query = ActivitySpecifications::with(['activity']);

    
    if ($request->query('status') === 'archived') {
        $query->onlyTrashed(); 
    } else {
        $query->withoutTrashed();
    }

    $specifications = $query->get();

    return ActivitySpecificationResource::collection($specifications)->additional([
        'success' => true,
        'message' => $request->query('status') === 'archived' 
            ? 'Archived Activity Specifications retrieved successfully.' 
            : 'Activity Specifications retrieved successfully.',
        'meta' => [
            'total' => $specifications->count(),
        ]
    ]);
}

    /**
     * Display the specified resource.
     */
    public function show($Id)
    {
        $specification = ActivitySpecifications::findOrFail($Id);
        return new ActivitySpecificationResource($specification);

    }

    
    public function update(UpdateActivity $request, $Id)
    {
        $specification = ActivitySpecifications::findOrFail($Id);
        $specification->update($request->validated());
        return (new ActivitySpecificationResource($specification))
            ->additional(['message' => 'Activity Specification updated successfully.']);
    }

    
    public function destroy($Id)
    {
        $specification = ActivitySpecifications::findOrFail($Id);
        $specification->delete();

        return response()->json([
            'success' => true,
            'message' => 'Activity Specification moved to archive.'
        ]);
    }
    
    public function restore($Id)
    {
        $specification = ActivitySpecifications::onlyTrashed()->findOrFail($Id);
        $specification->restore();

        return response()->json([
            'success' => true,
            'message' => 'Activity Specification restored successfully.'
        ]);
    }
    
}

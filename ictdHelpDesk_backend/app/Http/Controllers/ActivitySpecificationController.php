<?php

namespace App\Http\Controllers;

use App\Models\ActivitySpecifications;
use App\Http\Resources\ActivitySpecificationResource;
use Illuminate\Http\Request;

class ActivitySpecificationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $specification = ActivitySpecifications::with(['activity'])->get();
        return ActivitySpecificationResource::collection($specification)->additional([
            'message' => 'Activity Specifications retrieved successfully.',
            'meta' => [
                'total' => $specification->count(),
            ]
        ]);

    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(ActivitySpecifications $activitySpecifications)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ActivitySpecifications $activitySpecifications)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ActivitySpecifications $activitySpecifications)
    {
        //
    }
}

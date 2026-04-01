<?php

namespace App\Http\Controllers;

use App\Http\Resources\RemarksResource;
use App\Models\Remark;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class RemarkController extends Controller
{
    public function store(Request $request) {
        $user = Auth::user();
        $request->validate([
            'body' => 'required|string',
            'remarkable_id' => 'required|integer',
            'remarkable_type' => 'required|string',
        ]);

        $modelMap = [
            'ticket' => Ticket::class,
        ];

        $modelClass = $modelMap[strtolower($request->remarkable_type)] ?? null;
        $model = $modelClass ? $modelClass::find($request->remarkable_id) : null;

        $remark = $model->remarks()->create([
            'body' => $request->body,
            'user_id' => $user->id,
        ]);

        return new RemarksResource($remark->load('user'));
    }
    public function index(Request $request) {
        $request->validate([
            'remarkable_id' => 'required|integer',
            'remarkable_type' => 'required|string',
        ]);

        $modelMap = [
            'ticket' => Ticket::class,
        ];

        $modelClass = $modelMap[strtolower($request->remarkable_type)] ?? null;
        $model = $modelClass ? $modelClass::find($request->remarkable_id) : null;

        if (!$model) {
            return response()->json(['message' => 'Model not found'], 404);
        }

        return RemarksResource::collection($model->remarks()->with('user')->get());
    }
    public function update(Request $request, $id) {
        $request->validate([
            'body' => 'required|string',
        ]);

        $remark = Remark::find($id);

        if (!$remark) {
            return response()->json(['message' => 'Remark not found'], 404);
        }

        // Optional: Check if the authenticated user owns the remark
        if ($remark->user_id !== Auth::id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $remark->update([
            'body' => $request->body,
        ]);

        return new RemarksResource($remark->load('user'));
    }

    public function destroy($id)
    {
        $remark = Remark::find($id);

        if (!$remark) {
            return response()->json(['message' => 'Remark not found'], 404);
        }

        // Authorization: Only the owner or an admin should delete
        if ($remark->user_id !== Auth::id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $remark->delete(); // This triggers the Soft Delete

        return response()->json(['message' => 'Remark deleted successfully']);
    }
}

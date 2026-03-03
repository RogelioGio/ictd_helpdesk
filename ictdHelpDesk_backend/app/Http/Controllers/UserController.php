<?php

namespace App\Http\Controllers;
use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Requests\AddUserRequest;
use Illuminate\Support\Facades\Hash;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
class UserController extends Controller
{

public function store(AddUserRequest $request)
    {
        $data = $request->validated();
        $data['password'] = Hash::make($data['password']);
        $user = User::create($data);

        return (new UserResource($user))
            ->additional(['message' => 'User created successfully.'])
            ->response()
            ->setStatusCode(201);
    }

public function index(Request $request)
{
    $query = User::with(['office_department_division', 'account_role']);
    $request->query('status') === 'archived' ? $query->onlyTrashed() : $query->withoutTrashed();

    $users = $query->get();

    return UserResource::collection($users)->additional([
        'success' => true, // Add this here!
        'message' => $request->query('status') === 'archived' ? 'Archived users retrieved.' : ' Users retrieved.',
        'meta'    => [
            'total' => $users->count(),
        ]
    ]);
}

public function show($id)
    {
        $user = User::with(['office_department_division', 'account_role'])->withTrashed()->findOrFail($id);

        return (new UserResource($user))
            ->additional(['message' => 'User retrieved successfully.']);
    }

    public function update(UpdateUserRequest $request, $id)
    {
        $user = User::withTrashed()->findOrFail($id);
        $data = $request->validated();

        if ($request->filled('password')) {
            $data['password'] = Hash::make($data['password']);

        } else {
            unset($data['password']);
        }

        $user->update($data);

        return (new UserResource($user))
            ->additional(['message' => 'User updated successfully.']);
    }

 public function destroy($id)
{

    $user = User::findOrFail($id);

    $user->delete();

    return response()->json([
        'success' => true,
        'message' => 'User moved to archive.'
    ]);
}


public function restore($id)
{

    $user = User::withTrashed()->findOrFail($id);

    if (!$user->trashed()) {
        return response()->json([
            'success' => false,
            'message' => 'User is already active.'
        ], 400);
    }

    $user->restore();

    return response()->json([
        'success' => true,
        'message' => 'User restored successfully.'
    ]);
}

public function forceDelete($id)
{

    $user = User::withTrashed()->findOrFail($id);


    if (!$user->trashed()) {
        return response()->json([
            'success' => false,
            'message' => 'Only archived users can be permanently deleted.'
        ], 400);
    }

    $user->forceDelete();

    return response()->json([
        'success' => true,
        'message' => 'User permanently deleted from the system.'
    ]);
}

public function resetPassword($id)
{
    $user = User::findOrFail($id);
    $newPassword = 'lra@123'; // default password for reset
    $user->password = Hash::make($newPassword);
    $user->save();

    return response()->json([
        'success' => true,
        'message' => 'User password has been reset.',
        'new_password' => $newPassword
    ]);


}

public function userPerRole($roleID){
    $officers = User::whereHas('account_role', function($query) use ($roleID) {
        $query->where('id', $roleID);
    })->get();

    return UserResource::collection($officers)->additional([
        'success' => true,
        'meta'    => [
            'total' => $officers->count(),
        ]
    ]);
}

public function getResponders()
{
    $responders = User::whereHas('account_role', function($query) {
        $query->whereIn('id', [2, 3, 4, ]); // Assuming 'Responder' has ID 2, 'Officer' has ID 3, 'Admin' has ID 4, and 'Super Admin' has ID 5
    })->get();

    return UserResource::collection($responders)->additional([
        'success' => true,
        'meta'    => [
            'total' => $responders->count(),
        ]
    ]);
}





}



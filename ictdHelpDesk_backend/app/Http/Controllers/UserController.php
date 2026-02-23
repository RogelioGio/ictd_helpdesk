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
    public function store(AddUserRequest $request){


    $validated = $request->validated();

$user = User::create([
            'employeeID' => $validated['employeeID'],
            'firstName'  => $validated['firstName'],
            'lastName'   => $validated['lastName'],
            'username'   => $validated['username'],
            'email'      => $validated['email'],
            'password'   => Hash::make($validated['password']),
            'designation' => $validated['designation'],
            'office_department_division_id' => $validated['office_department_division_id'],
            'account_role_id' => $validated['account_role_id'],
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'User created successfully',
            'data' => $user
        ], 201);
    }

public function index()
{
// withTrashed() includes records where deleted_at is NOT NULL
    $users = User::with(['office_department_division', 'account_role'])
                 ->withTrashed() 
                 ->get();

    return UserResource::collection($users);
}

public function show($id)
{
    $user = User::with(['office_department_division', 'account_role'])
                ->withTrashed() 
                ->findOrFail($id);
                
    return new UserResource($user);
}


public function update(UpdateUserRequest $request, $id)
{
    $user = User::findOrFail($id);
    $data = $request->validated();

    // Only hash and update password if it was provided
    if ($request->filled('password')) {
        $data['password'] = bcrypt($request->password);
    } else {
        unset($data['password']);
    }

    $user->update($data);

    return response()->json([
        'message' => 'User updated successfully',
        'data' => new UserResource($user)
    ]);
}
public function destroy($id)
{
    $user = User::findOrFail($id);
    
 

    $user->delete(); // This performs the Soft Delete

    return response()->json([
        'status' => 'success',
        'message' => 'User moved to trash successfully.'
    ]);
}


public function restore($id)
{
    $user = User::withTrashed()->findOrFail($id);
    $user->restore();

    return response()->json(['message' => 'User restored successfully.', 'data' => new UserResource($user)]);
}

// FORCE DELETE: Permanently remove from DB
public function forceDelete($id)
{
    $user = User::withTrashed()->findOrFail($id);
    $user->forceDelete();

    return response()->json(['message' => 'User permanently removed from system.']);
}

}

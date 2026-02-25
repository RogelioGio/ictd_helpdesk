<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\AccountRoleController;
use App\Http\Controllers\OfficeDepartmentController;

Route::post('/login', [AuthController::class, 'login']);
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);


       
});

//USERS

Route::get('users/archive', [UserController::class, 'archived']);

Route::post('users/{id}/restore', [UserController::class, 'restore']);
Route::delete('users/{id}/force', [UserController::class, 'forceDelete']);
Route::apiResource('users', UserController::class);

//DEPARTMENTS
Route::apiResource('departments', OfficeDepartmentController::class);
Route::post('departments/{id}/restore', [OfficeDepartmentController::class, 'restore']);


//ROLES
Route::get('roles', [AccountRoleController::class, 'index']);
Route::get('roles/{id}', [AccountRoleController::class, 'show']);
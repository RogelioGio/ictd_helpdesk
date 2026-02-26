<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\AccountRoleController;
use App\Http\Controllers\OfficeDepartmentController;

Route::post('/login', [AuthController::class, 'login']);
// Route::get('/user', function (Request $request) {
//     return $request->user();
// })->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::post('/logout', [AuthController::class, 'logout']);




    Route::post('users/{id}/restore', [UserController::class, 'restore']);
    Route::delete('users/{id}/force', [UserController::class, 'forceDelete']);
    Route::post('users/{id}/reset-password', [UserController::class, 'resetPassword']);
    Route::get('users/archive', [UserController::class, 'archived']);
    Route::apiResource('users', UserController::class);

    
    Route::apiResource('departments', OfficeDepartmentController::class);
    Route::post('departments/{id}/restore', [OfficeDepartmentController::class, 'restore']);

    Route::get('roles', [AccountRoleController::class, 'index']);
    Route::get('roles/{id}', [AccountRoleController::class, 'show']);
});






Route::post('users/{id}/restore', [UserController::class, 'restore']);

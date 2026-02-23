<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;


Route::post('/login', [AuthController::class, 'login']);
// Route::get('/user', function (Request $request) {
//     return $request->user();
// })->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

//Users
       
});


 Route::apiResource('users', UserController::class);
 Route::post('users/{id}/restore', [UserController::class, 'restore']);
 Route::delete('users/{id}/force', [UserController::class, 'forceDelete']);



<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AuthController;

Route::post('/login', [AuthController::class, 'login'])->name('login');

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', function (Request $request) {
    $user = $request->user();
    
    return response()->json([
        'id'    => $user->id,
        'name'  => $user->name,
        'email' => $user->email,
        'role'  => $user->role ?? 'Viewer' 
    ]);
});

    Route::patch('/profile', [AuthController::class, 'updateInfo']);
    Route::put('/profile/password', [AuthController::class, 'updatePassword']);


    Route::get('/users', [AuthController::class, 'index']);
    Route::post('/users', [AuthController::class, 'store']);
    Route::put('/users/{id}', [AuthController::class, 'update']);
    Route::delete('/users/{id}', [AuthController::class, 'destroy']);

   
    Route::get('/dashboard/summary', [DashboardController::class, 'getSummaryData']);
    Route::get('/dashboard/defaulters', [DashboardController::class, 'getDefaultersList']);
    
    Route::post('/defaulters', [DashboardController::class, 'store']);
    Route::put('/defaulters/{id}', [DashboardController::class, 'update']);
    Route::delete('/defaulters/{id}', [DashboardController::class, 'destroy']);
    
});




// Reset Pass ------------------------------------------------------------------->
use Illuminate\Support\Facades\Password;

Route::get('/reset-password/{token}', function ($token) {
    return redirect('http://localhost:5173/reset-password?token=' . $token);
})->name('password.reset'); 

// Forget Pass ------------------------------------------------------------------->

Route::post('/forgot-password', function (Request $request) {
    $request->validate(['email' => 'required|email']);

    $status = Password::sendResetLink(
        $request->only('email')
    );

    if ($status === Password::RESET_LINK_SENT) {
        return response()->json([
            'success' => true,
            'message' => 'Password reset link is working but real emails are disabled on localhost.'
        ], 200);
    }

    return response()->json([
        'success' => false,
        'message' => __($status)
    ], 422);
})->middleware('guest');
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid credentials match.'
            ], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'token' => $token,
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role ?? 'Viewer'
            ]
        ]);
    }

    public function updateInfo(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
        ]);

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Profile details updated successfully.',
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role ?? 'Viewer'
            ]
        ], 200);
    }

    public function updatePassword(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'current_password' => 'required|current_password',
            'password' => ['required', 'string', Password::min(6), 'confirmed'],
        ]);

        $user->update([
            'password' => Hash::make($request->password),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Password updated securely.'
        ], 200);
    }

//   index ------------------------------------------------------------------------------------------->
    public function index(Request $request)
    {
        $users = User::all()->map(function ($user) {
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role ?? 'Viewer',
            ];
        });

        return response()->json($users, 200);
    }

//   store ------------------------------------------------------------------------------------------->

    public function store(Request $request)
    {
        $operator = $request->user();
        $operatorRole = strtoupper(str_replace([' ', '-'], '', $operator->role ?? 'Viewer'));

        if (!in_array($operatorRole, ['SUPERADMIN', 'ADMIN'])) {
            return response()->json(['message' => 'Action unauthorized.'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email',
            'role' => ['required', 'string'],
            'password' => 'required|string|min:6',
        ]);

        $targetRoleClean = strtoupper(str_replace([' ', '-'], '', $validated['role']));

        if ($targetRoleClean === 'SUPERADMIN' && $operatorRole !== 'SUPERADMIN') {
            return response()->json(['message' => 'Admins cannot create Super Admin root accounts.'], 403);
        }

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'], 
        ]);

        return response()->json([
            'success' => true,
            'message' => 'User created successfully.',
            'user' => $user
        ], 201);
    }

 //   update ------------------------------------------------------------------------------------------->

    public function update(Request $request, $id)
    {
        $operator = $request->user();
        $operatorRole = strtoupper(str_replace([' ', '-'], '', $operator->role ?? 'Viewer'));

        if (!in_array($operatorRole, ['SUPERADMIN', 'ADMIN'])) {
            return response()->json(['message' => 'Action unauthorized.'], 403);
        }

        $targetUser = User::findOrFail($id);
        $targetRole = strtoupper(str_replace([' ', '-'], '', $targetUser->role ?? 'Viewer'));

        if ($targetRole === 'SUPERADMIN' && $operatorRole !== 'SUPERADMIN') {
            return response()->json(['message' => 'Admins are restricted from altering Super Admin accounts.'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $targetUser->id,
            'role' => ['required', 'string'],
            'password' => 'nullable|string',
        ]);

        $inputRoleClean = strtoupper(str_replace([' ', '-'], '', $validated['role']));

        if (($inputRoleClean === 'SUPERADMIN' || $targetRole === 'SUPERADMIN') && $operatorRole !== 'SUPERADMIN') {
            return response()->json(['message' => 'Unauthorized action for target security role configurations.'], 403);
        }

        $targetUser->name = $validated['name'];
        $targetUser->email = $validated['email'];
        $targetUser->role = $validated['role']; 

        if (!empty($validated['password']) && strlen($validated['password']) >= 6) {
            $targetUser->password = Hash::make($validated['password']);
        }
        $targetUser->save();

        return response()->json([
            'success' => true,
            'message' => 'User records updated successfully.',
            'user' => $targetUser
        ], 200);
    }

//   destroy ------------------------------------------------------------------------------------------->

    public function destroy(Request $request, $id)
    {
        $operator = $request->user();
        $operatorRole = strtoupper(str_replace([' ', '-'], '', $operator->role ?? 'Viewer'));

        if (!in_array($operatorRole, ['SUPERADMIN', 'ADMIN'])) {
            return response()->json(['message' => 'Action unauthorized.'], 403);
        }

        $targetUser = User::findOrFail($id);
        $targetRole = strtoupper(str_replace([' ', '-'], '', $targetUser->role ?? 'Viewer'));

        if ($targetRole === 'SUPERADMIN' && $operatorRole !== 'SUPERADMIN') {
            return response()->json(['message' => 'Admins cannot delete Super Admin accounts.'], 403);
        }

        if ($operator->id === $targetUser->id) {
            return response()->json(['message' => 'You cannot delete your own logged-in session account.'], 400);
        }

        $targetUser->delete();

        return response()->json([
            'success' => true,
            'message' => 'Account successfully removed.'
        ], 200);
    }
}
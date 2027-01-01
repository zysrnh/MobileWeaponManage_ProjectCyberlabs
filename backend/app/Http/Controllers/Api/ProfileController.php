<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ProfileController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:40'],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_avatar' => ['nullable', 'boolean'],
        ]);

        $avatarPath = $user->avatar_path;

        if (! empty($validated['remove_avatar']) && $avatarPath) {
            $oldFull = public_path($avatarPath);
            if (is_file($oldFull)) {
                @unlink($oldFull);
            }
            $avatarPath = null;
        }

        if ($request->hasFile('avatar')) {
            $file = $request->file('avatar');
            $dir = public_path('uploads/avatars');
            if (! is_dir($dir)) {
                mkdir($dir, 0755, true);
            }

            if ($avatarPath) {
                $oldFull = public_path($avatarPath);
                if (is_file($oldFull)) {
                    @unlink($oldFull);
                }
            }

            $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
            $filename = 'user_'.$user->id.'_'.Str::random(10).'.'.$ext;
            $file->move($dir, $filename);
            $avatarPath = 'uploads/avatars/'.$filename;
        }

        $user->update([
            'name' => trim($validated['name']),
            'phone' => isset($validated['phone']) && trim((string) $validated['phone']) !== ''
                ? trim((string) $validated['phone'])
                : null,
            'avatar_path' => $avatarPath,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Profil berhasil diperbarui.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'phone' => $user->phone,
                'avatar_url' => $user->avatar_path ? url($user->avatar_path) : null,
            ],
        ]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        if (! Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Kata sandi saat ini tidak sesuai.',
            ], 422);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Kata sandi berhasil diperbarui.',
        ]);
    }
}

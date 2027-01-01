<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DeviceToken;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'device_name' => ['nullable', 'string', 'max:120'],
            'fcm_token' => ['nullable', 'string', 'max:512'],
            'platform' => ['nullable', 'string', 'max:30'],
        ]);

        $user = User::query()->where('email', $validated['email'])->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau kata sandi salah.',
            ], 401);
        }

        if (! $user->canAccessMobile()) {
            return response()->json([
                'success' => false,
                'message' => 'Akun Admin Gudang hanya dapat digunakan di Website Admin.',
            ], 403);
        }

        $deviceName = $validated['device_name'] ?? 'armorysync-mobile';
        $token = $user->createToken($deviceName)->plainTextToken;

        if (! empty($validated['fcm_token'])) {
            DeviceToken::query()->updateOrCreate(
                ['fcm_token' => $validated['fcm_token']],
                [
                    'user_id' => $user->id,
                    'platform' => $validated['platform'] ?? 'android',
                    'device_name' => $deviceName,
                    'last_used_at' => now(),
                ],
            );
        }

        return response()->json([
            'success' => true,
            'token' => $token,
            'user' => $this->serializeUser($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'user' => $this->serializeUser($request->user()),
        ]);
    }

    public function registerDeviceToken(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'fcm_token' => ['required', 'string', 'max:512'],
            'platform' => ['nullable', 'string', 'max:30'],
            'device_name' => ['nullable', 'string', 'max:120'],
        ]);

        DeviceToken::query()->updateOrCreate(
            ['fcm_token' => $validated['fcm_token']],
            [
                'user_id' => $request->user()->id,
                'platform' => $validated['platform'] ?? 'android',
                'device_name' => $validated['device_name'] ?? 'android-device',
                'last_used_at' => now(),
            ],
        );

        return response()->json([
            'success' => true,
            'message' => 'Token perangkat tersimpan.',
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        if ($request->filled('fcm_token')) {
            DeviceToken::query()
                ->where('user_id', $request->user()->id)
                ->where('fcm_token', $request->input('fcm_token'))
                ->delete();
        }

        $request->user()->currentAccessToken()?->delete();

        return response()->json([
            'success' => true,
            'message' => 'Berhasil keluar.',
        ]);
    }

    private function serializeUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'phone' => $user->phone,
            'avatar_url' => $user->avatar_path ? url($user->avatar_path) : null,
        ];
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    private const ALLOWED_ROLES = [
        User::ROLE_SUPER_ADMIN,
        User::ROLE_ADMIN,
        User::ROLE_PETUGAS,
        User::ROLE_PETINGGI,
    ];

    private function ensureSuperAdmin(Request $request): void
    {
        if ($request->user()?->role !== User::ROLE_SUPER_ADMIN) {
            abort(403, 'Hanya Super Admin yang dapat mengelola akun pengguna.');
        }
    }

    public function index(Request $request): Response
    {
        $this->ensureSuperAdmin($request);

        $search = trim((string) $request->query('search', ''));
        $role = trim((string) $request->query('role', ''));

        $query = User::query()->orderBy('id');

        if (in_array($role, self::ALLOWED_ROLES, true)) {
            $query->where('role', $role);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query
            ->paginate(7)
            ->withQueryString()
            ->through(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'access' => $u->canAccessWeb() ? 'Web Admin' : 'Mobile App',
                'created_at' => $u->created_at?->format('d M Y'),
            ]);

        $summary = [
            'total' => User::query()->count(),
            'super_admin' => User::query()->where('role', User::ROLE_SUPER_ADMIN)->count(),
            'admin' => User::query()->where('role', User::ROLE_ADMIN)->count(),
            'petugas' => User::query()->where('role', User::ROLE_PETUGAS)->count(),
            'petinggi' => User::query()->where('role', User::ROLE_PETINGGI)->count(),
        ];

        return Inertia::render('Users/Index', [
            'users' => $users,
            'summary' => $summary,
            'filters' => [
                'search' => $search,
                'role' => $role,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->ensureSuperAdmin($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:150', 'unique:users,email'],
            'role' => ['required', Rule::in(self::ALLOWED_ROLES)],
            'password' => ['required', 'string', 'min:8', 'max:100'],
        ]);

        User::query()->create([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'role' => $validated['role'],
            'password' => Hash::make($validated['password']),
            'email_verified_at' => now(),
        ]);

        return back()->with('success', "Akun {$validated['name']} berhasil ditambahkan.");
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $this->ensureSuperAdmin($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:150', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['required', Rule::in(self::ALLOWED_ROLES)],
            'password' => ['nullable', 'string', 'min:8', 'max:100'],
        ]);

        if ($user->id === $request->user()?->id && $validated['role'] !== User::ROLE_SUPER_ADMIN) {
            return back()->withErrors([
                'role' => 'Tidak dapat menurunkan role akun Super Admin yang sedang Anda gunakan.',
            ]);
        }

        $payload = [
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'role' => $validated['role'],
        ];

        if (! empty($validated['password'])) {
            $payload['password'] = Hash::make($validated['password']);
        }

        $user->update($payload);

        return back()->with('success', "Data & role akun {$user->name} berhasil diperbarui.");
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        $this->ensureSuperAdmin($request);

        if ($user->id === $request->user()?->id) {
            return back()->withErrors([
                'user' => 'Tidak dapat menghapus akun yang sedang login.',
            ]);
        }

        $name = $user->name;
        $user->delete();

        return back()->with('success', "Akun {$name} berhasil dihapus.");
    }
}

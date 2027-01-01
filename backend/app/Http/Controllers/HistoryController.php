<?php

namespace App\Http\Controllers;

use App\Models\WeaponHistory;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HistoryController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $type = trim((string) $request->query('type', ''));
        $month = trim((string) $request->query('month', ''));
        $date = trim((string) $request->query('date', ''));

        $query = WeaponHistory::query()
            ->with(['weapon:id,category_id,name,code_prefix,image_path', 'weapon.category:id,name', 'user:id,name'])
            ->orderByDesc('occurred_at')
            ->orderByDesc('id');

        if (in_array($type, [
            WeaponHistory::TYPE_MASUK,
            WeaponHistory::TYPE_KELUAR,
            WeaponHistory::TYPE_PINJAM,
            WeaponHistory::TYPE_KEMBALI,
        ], true)) {
            $query->where('type', $type);
        }

        if (preg_match('/^\d{4}-\d{2}$/', $month)) {
            [$year, $mon] = explode('-', $month);
            $query->whereYear('occurred_at', (int) $year)
                ->whereMonth('occurred_at', (int) $mon);
        }

        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            $query->whereDate('occurred_at', $date);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('unit_code', 'like', "%{$search}%")
                    ->orWhere('borrower_name', 'like', "%{$search}%")
                    ->orWhere('borrower_unit', 'like', "%{$search}%")
                    ->orWhere('notes', 'like', "%{$search}%")
                    ->orWhereHas('weapon', fn ($wq) => $wq->where('name', 'like', "%{$search}%"));
            });
        }

        $histories = $query
            ->paginate(5)
            ->withQueryString()
            ->through(fn (WeaponHistory $h) => [
                'id' => $h->id,
                'type' => $h->type,
                'unit_code' => $h->unit_code,
                'weapon_id' => $h->weapon_id,
                'weapon_name' => $h->weapon?->name ?? '-',
                'weapon_prefix' => $h->weapon?->code_prefix ?? '-',
                'weapon_image' => $h->weapon?->image_path,
                'category_name' => $h->weapon?->category?->name ?? '-',
                'borrower_name' => $h->borrower_name,
                'borrower_unit' => $h->borrower_unit,
                'notes' => $h->notes,
                'user_name' => $h->user?->name ?? 'Sistem',
                'occurred_date' => $h->occurred_at->translatedFormat('d M Y'),
                'occurred_time' => $h->occurred_at->format('H:i:s'),
                'occurred_full' => $h->occurred_at->format('d/m/Y H:i:s'),
            ]);

        $summary = [
            'total' => WeaponHistory::query()->count(),
            'masuk' => WeaponHistory::query()->where('type', WeaponHistory::TYPE_MASUK)->count(),
            'keluar' => WeaponHistory::query()->where('type', WeaponHistory::TYPE_KELUAR)->count(),
            'pinjam' => WeaponHistory::query()->where('type', WeaponHistory::TYPE_PINJAM)->count(),
            'kembali' => WeaponHistory::query()->where('type', WeaponHistory::TYPE_KEMBALI)->count(),
        ];

        $months = WeaponHistory::query()
            ->selectRaw("DATE_FORMAT(occurred_at, '%Y-%m') as ym")
            ->distinct()
            ->orderByDesc('ym')
            ->pluck('ym')
            ->filter()
            ->values()
            ->all();

        $currentYm = now()->format('Y-m');
        if (!in_array($currentYm, $months, true)) {
            array_unshift($months, $currentYm);
        }

        return Inertia::render('History/Index', [
            'histories' => $histories,
            'summary' => $summary,
            'availableMonths' => $months,
            'filters' => [
                'search' => $search,
                'type' => $type,
                'month' => $month,
                'date' => $date,
            ],
        ]);
    }
}

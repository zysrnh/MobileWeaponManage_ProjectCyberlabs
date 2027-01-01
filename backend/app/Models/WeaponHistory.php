<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'weapon_id',
    'weapon_unit_id',
    'checkout_history_id',
    'unit_code',
    'user_id',
    'type',
    'borrower_name',
    'borrower_unit',
    'returner_name',
    'notes',
    'idempotency_key',
    'occurred_at',
])]
class WeaponHistory extends Model
{
    public const TYPE_MASUK = 'masuk';
    public const TYPE_KELUAR = 'keluar';
    public const TYPE_PINJAM = 'pinjam';
    public const TYPE_KEMBALI = 'kembali';

    public function weapon(): BelongsTo
    {
        return $this->belongsTo(Weapon::class);
    }

    public function weaponUnit(): BelongsTo
    {
        return $this->belongsTo(WeaponUnit::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function checkoutHistory(): BelongsTo
    {
        return $this->belongsTo(self::class, 'checkout_history_id');
    }

    public function returnHistory(): HasOne
    {
        return $this->hasOne(self::class, 'checkout_history_id');
    }

    protected function casts(): array
    {
        return [
            'occurred_at' => 'datetime',
        ];
    }
}

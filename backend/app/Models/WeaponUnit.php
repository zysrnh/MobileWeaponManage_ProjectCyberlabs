<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['weapon_id', 'code', 'status', 'last_transaction_at'])]
class WeaponUnit extends Model
{
    use HasFactory;

    public const STATUS_TERSEDIA = 'tersedia';
    public const STATUS_KELUAR = 'keluar';

    public function weapon(): BelongsTo
    {
        return $this->belongsTo(Weapon::class);
    }

    protected function casts(): array
    {
        return [
            'last_transaction_at' => 'datetime',
        ];
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    protected $fillable = [
        'code',
        'discount_type',
        'discount_value',
        'minimum_amount',
        'usage_limit',
        'used_count',
        'starts_at',
        'expires_at',
        'is_active',
        'show_in_banner',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'show_in_banner' => 'boolean',
            'discount_value' => 'decimal:2',
            'minimum_amount' => 'decimal:2',
            'starts_at' => 'date',
            'expires_at' => 'date',
        ];
    }
}

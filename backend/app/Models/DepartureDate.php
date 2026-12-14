<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DepartureDate extends Model
{
    protected $fillable = [
        'package_id',
        'departure_date',
        'total_seats',
        'available_seats',
        'price',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'departure_date' => 'date:Y-m-d',
            'price' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function package()
    {
        return $this->belongsTo(TravelPackage::class, 'package_id');
    }
}

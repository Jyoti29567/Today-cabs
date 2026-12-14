<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Itinerary extends Model
{
    protected $fillable = [
        'package_id',
        'day_number',
        'title',
        'description',
        'transfer_summary',
        'stay_name',
        'stay_rating',
        'stay_checkin',
        'stay_checkout',
        'meals',
        'activities',
        'is_leisure',
    ];

    protected function casts(): array
    {
        return [
            'meals' => 'array',
            'activities' => 'array',
            'is_leisure' => 'boolean',
        ];
    }

    public function package()
    {
        return $this->belongsTo(TravelPackage::class, 'package_id');
    }
}

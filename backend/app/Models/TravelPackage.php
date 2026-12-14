<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TravelPackage extends Model
{
    protected $table = 'packages';
    protected $fillable = [
        'destination_id',
        'category_id',
        'title',
        'slug',
        'location',
        'duration_days',
        'price',
        'old_price',
        'rating',
        'review_count',
        'badge',
        'overview',
        'short_description',
        'highlights',
        'inclusions',
        'exclusions',
        'duration_options',
        'stay_options',
        'transfers_info',
        'know_before_you_go',
        'policies',
        'tourism_info',
        'meta_title',
        'meta_description',
        'meta_keywords',
        'canonical_url',
        'og_image',
        'is_indexable',
        'sort_order',
        'cover_image',
        'is_featured',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'highlights' => 'array',
            'inclusions' => 'array',
            'exclusions' => 'array',
            'duration_options' => 'array',
            'stay_options' => 'array',
            'transfers_info' => 'array',
            'know_before_you_go' => 'array',
            'policies' => 'array',
            'price' => 'decimal:2',
            'old_price' => 'decimal:2',
            'rating' => 'decimal:1',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
            'is_indexable' => 'boolean',
        ];
    }

    public function destination()
    {
        return $this->belongsTo(Destination::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function images()
    {
        return $this->hasMany(PackageImage::class, 'package_id')->orderBy('sort_order');
    }

    public function itineraries()
    {
        return $this->hasMany(Itinerary::class, 'package_id')->orderBy('day_number');
    }

    public function departureDates()
    {
        return $this->hasMany(DepartureDate::class, 'package_id')->orderBy('departure_date');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class, 'package_id');
    }
}

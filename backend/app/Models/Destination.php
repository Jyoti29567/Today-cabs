<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Destination extends Model
{
    protected $fillable = ['name', 'slug', 'region', 'hero_image', 'overview', 'best_time', 'is_featured', 'is_active', 'meta_description', 'meta_title', 'meta_keywords', 'canonical_url', 'og_image', 'is_indexable', 'sort_order'];

    protected function casts(): array
    {
        return ['is_featured' => 'boolean', 'is_active' => 'boolean', 'is_indexable' => 'boolean'];
    }

    public function packages()
    {
        return $this->hasMany(TravelPackage::class, 'destination_id');
    }

    public function activities()
    {
        return $this->hasMany(Activity::class, 'destination_id');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Activity extends Model
{
    protected $fillable = ['name', 'slug', 'destination_id', 'category', 'price', 'image', 'description', 'highlights', 'meta_title', 'meta_description', 'meta_keywords', 'canonical_url', 'og_image', 'is_indexable', 'sort_order', 'is_active'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'is_indexable' => 'boolean', 'highlights' => 'array', 'price' => 'decimal:2'];
    }

    public function destination()
    {
        return $this->belongsTo(Destination::class);
    }
}

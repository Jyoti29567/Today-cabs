<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContentPage extends Model
{
    protected $fillable = ['slug', 'title', 'kicker', 'description', 'content', 'image', 'template_data', 'meta_title', 'meta_description', 'meta_keywords', 'canonical_url', 'og_image', 'is_indexable', 'status', 'sort_order'];

    protected function casts(): array
    {
        return ['is_indexable' => 'boolean', 'template_data' => 'array'];
    }
}

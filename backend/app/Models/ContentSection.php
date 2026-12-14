<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContentSection extends Model
{
    protected $fillable = ['location', 'key', 'type', 'title', 'subtitle', 'content', 'image', 'link', 'link_label', 'data', 'sort_order', 'is_active'];

    protected function casts(): array
    {
        return ['data' => 'array', 'is_active' => 'boolean'];
    }
}

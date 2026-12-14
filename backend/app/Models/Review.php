<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $fillable = ['package_id', 'user_id', 'name', 'rating', 'comment', 'travelled_from', 'is_published', 'is_popular'];

    protected function casts(): array
    {
        return ['is_published' => 'boolean', 'is_popular' => 'boolean', 'rating' => 'decimal:1'];
    }

    public function package()
    {
        return $this->belongsTo(TravelPackage::class, 'package_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

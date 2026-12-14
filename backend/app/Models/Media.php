<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    protected $table = 'media';
    protected $fillable = ['name', 'disk', 'path', 'url', 'mime_type', 'size', 'width', 'height', 'alt_text'];
}

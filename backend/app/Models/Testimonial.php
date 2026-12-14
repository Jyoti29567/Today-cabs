<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Testimonial extends Model { protected $fillable=['name','trip','text','rating','image','is_featured','sort_order','is_active','region']; protected function casts():array{return ['is_active'=>'boolean','is_featured'=>'boolean','rating'=>'decimal:1'];} }

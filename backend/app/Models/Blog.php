<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Blog extends Model { protected $fillable=['title','slug','excerpt','category','author','content','cover_image','meta_title','meta_description','meta_keywords','canonical_url','og_image','is_indexable','status','published_at','region']; protected function casts():array{return ['published_at'=>'datetime','is_indexable'=>'boolean'];} }

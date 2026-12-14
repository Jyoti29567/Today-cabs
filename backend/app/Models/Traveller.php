<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Traveller extends Model { protected $fillable=['booking_id','name','age','gender','id_type','id_number']; }

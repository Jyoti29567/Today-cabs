<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Enquiry extends Model
{
    protected $fillable = [
        'name',
        'phone',
        'email',
        'travellers',
        'travel_date',
        'destination',
        'message',
        'mode',
        'status',
        'type',
        'assignment',
        'internal_notes',
        'follow_up_at',
    ];
}

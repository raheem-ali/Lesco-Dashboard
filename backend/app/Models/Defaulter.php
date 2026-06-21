<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Defaulter extends Model
{
    protected $fillable = [
        'consumer_name',
        'reference_number',
        'circle_id',
        'tariff',
        'tariff_group',
        'type',
        'outstanding_arrears',
        'months_overdue',
        'disconnection_status',
        'last_reading_date',
    ];
//   circle ------------------------------------------------------------------------------------------->

    public function circle()
    {
        return $this->belongsTo(Circle::class);
    }
}
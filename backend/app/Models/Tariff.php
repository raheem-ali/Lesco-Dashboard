<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tariff extends Model
{
    protected $fillable = ['code', 'description'];
//   defaulters ------------------------------------------------------------------------------------------->

    public function defaulters()
    {
        return $this->hasMany(Defaulter::class);
    }
}
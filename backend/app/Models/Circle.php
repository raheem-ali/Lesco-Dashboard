<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Circle extends Model
{
    protected $fillable = ['name'];
//   defaulters ------------------------------------------------------------------------------------------->

    public function defaulters()
    {
        return $this->hasMany(Defaulter::class);
    }
}
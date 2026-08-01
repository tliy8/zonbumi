<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Claim extends Model
{
    use HasFactory;

    protected $fillable = [
        'claim_id',
        'order_id',
        'customer_name',
        'email',
        'item_sku',
        'condition_notes',
        'status',
    ];
}

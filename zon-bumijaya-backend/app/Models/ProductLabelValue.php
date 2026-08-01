<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductLabelValue extends Model
{
    use HasFactory;

    protected $fillable = [
        'label_id',
        'value',
        'handle',
    ];

    public function label(): BelongsTo
    {
        return $this->belongsTo(ProductLabel::class, 'label_id');
    }
}

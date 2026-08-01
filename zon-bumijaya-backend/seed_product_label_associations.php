<?php

require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

// Clear existing pivot entries
DB::table('product_label_value')->truncate();

$associations = [
    // Product ID => array of label_value_ids
    1 => [1, 5, 7, 8], // Category: frozen-meats (1), Temp: FROZEN (5), Certs: halal (7), mesti (8)
    2 => [2, 5, 7, 8], // Category: dim-sum-pau (2), Temp: FROZEN (5), Certs: halal (7), mesti (8)
    3 => [3, 5, 7, 8], // Category: frozen-seafood (3), Temp: FROZEN (5), Certs: halal (7), mesti (8)
    4 => [2, 5, 7, 8], // Category: dim-sum-pau (2), Temp: FROZEN (5), Certs: halal (7), mesti (8)
];

foreach ($associations as $productId => $valueIds) {
    foreach ($valueIds as $valueId) {
        DB::table('product_label_value')->insert([
            'product_id'     => $productId,
            'label_value_id' => $valueId,
            'created_at'     => now(),
            'updated_at'     => now(),
        ]);
    }
}

echo "Seeded label associations for " . count($associations) . " products.\n";

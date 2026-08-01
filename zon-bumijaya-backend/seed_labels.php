<?php

require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\ProductLabel;
use App\Models\ProductLabelValue;

// Skip if already seeded
if (ProductLabel::count() > 0) {
    echo "Labels already seeded.\n";
    exit;
}

// Category label
$category = ProductLabel::create(['name' => 'Category', 'handle' => 'category']);
$catValues = [
    ['value' => 'Frozen Meats & Poultry', 'handle' => 'frozen-meats'],
    ['value' => 'Dim Sum & Pau',          'handle' => 'dim-sum-pau'],
    ['value' => 'Frozen Seafood',         'handle' => 'frozen-seafood'],
    ['value' => 'Ready Meals & Desserts', 'handle' => 'ready-meals'],
];
foreach ($catValues as $v) {
    ProductLabelValue::create(['label_id' => $category->id, 'value' => $v['value'], 'handle' => $v['handle']]);
}
echo "Created Category label with " . count($catValues) . " values.\n";

// Storage Temp label
$temp = ProductLabel::create(['name' => 'Storage Temp', 'handle' => 'storage_temp']);
$tempValues = [
    ['value' => 'Frozen (-18°C Deep Frozen)', 'handle' => 'FROZEN'],
    ['value' => 'Chilled (0-4°C Fresh)',       'handle' => 'CHILLED'],
];
foreach ($tempValues as $v) {
    ProductLabelValue::create(['label_id' => $temp->id, 'value' => $v['value'], 'handle' => $v['handle']]);
}
echo "Created Storage Temp label with " . count($tempValues) . " values.\n";

// Certifications label
$cert = ProductLabel::create(['name' => 'Certifications', 'handle' => 'certifications']);
$certValues = [
    ['value' => 'JAKIM Halal Certified', 'handle' => 'halal'],
    ['value' => 'MeSTI Safety Verified', 'handle' => 'mesti'],
];
foreach ($certValues as $v) {
    ProductLabelValue::create(['label_id' => $cert->id, 'value' => $v['value'], 'handle' => $v['handle']]);
}
echo "Created Certifications label with " . count($certValues) . " values.\n";

echo "\nAll default product labels seeded successfully!\n";

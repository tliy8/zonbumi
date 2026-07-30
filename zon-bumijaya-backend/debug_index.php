<?php
\Illuminate\Support\Facades\DB::listen(function ($query) {
    echo "SQL: " . $query->sql . "\n";
    echo "Bindings: " . json_encode($query->bindings) . "\n\n";
});

$ctx = app('aimeos.context')->get();
$mgr = \Aimeos\MShop::create($ctx, 'index');
$filter = $mgr->filter();
echo "--- INDEX SEARCH ---\n";
$items = $mgr->search($filter);
echo "Found: " . count($items) . "\n";

echo "--- PRODUCT 1 INDEX --- \n";
$filter = $mgr->filter();
$filter->setConditions($filter->compare('==', 'index.product.id', 1));
$items = $mgr->search($filter);
echo "Found by ID 1: " . count($items) . "\n";

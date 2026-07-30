<?php
$ctx = app('aimeos.context')->get();
$pm = \Aimeos\MShop::create($ctx, 'product');
$cm = \Aimeos\MShop::create($ctx, 'catalog');

echo "--- PRODUCTS ---\n";
foreach($pm->search($pm->filter()) as $p) {
    echo "ID: " . $p->getId() . " | Code: " . $p->getCode() . " | Status: " . $p->getStatus() . "\n";
}

echo "\n--- CATALOGS ---\n";
foreach($cm->search($cm->filter()) as $c) {
    echo "ID: " . $c->getId() . " | Code: " . $c->getCode() . " | Status: " . $c->getStatus() . "\n";
}

echo "\n--- INDEX CATALOG (Direct DB query) ---\n";
$results = \Illuminate\Support\Facades\DB::select("SELECT * FROM mshop_index_catalog");
foreach($results as $r) {
    print_r($r);
}

echo "\n--- INDEX TEXT (Direct DB query) ---\n";
$results = \Illuminate\Support\Facades\DB::select("SELECT * FROM mshop_index_text");
foreach($results as $r) {
    print_r($r);
}

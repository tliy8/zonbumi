<?php
$results = \Illuminate\Support\Facades\DB::select("SELECT * FROM mshop_index_price");
echo "--- INDEX PRICE ---\n";
foreach($results as $r) {
    print_r($r);
}

$results = \Illuminate\Support\Facades\DB::select("SELECT count(*) as count FROM mshop_product");
echo "--- PRODUCTS IN DB ---\n";
foreach($results as $r) {
    print_r($r);
}

$results = \Illuminate\Support\Facades\DB::select("SELECT count(*) as count FROM mshop_price");
echo "--- PRICES IN DB ---\n";
foreach($results as $r) {
    print_r($r);
}

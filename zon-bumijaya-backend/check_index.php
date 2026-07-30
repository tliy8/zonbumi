<?php
$price = \Illuminate\Support\Facades\DB::select("SELECT * FROM mshop_index_price");
echo "PRICE:\n"; print_r($price);
$text = \Illuminate\Support\Facades\DB::select("SELECT * FROM mshop_index_text");
echo "TEXT:\n"; print_r($text);
exit;

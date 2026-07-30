<?php
$ctx = app('aimeos.context')->get();
$cntl = \Aimeos\Frontend::create($ctx, 'product');
$items = $cntl->search();
echo "Frontend controller found: " . count($items) . "\n";

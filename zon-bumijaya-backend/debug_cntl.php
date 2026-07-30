<?php
$ctx = app('aimeos.context')->get();
$cntl = \Aimeos\Controller\Frontend::create($ctx, 'product');
$items = $cntl->search();
echo "Total from Frontend Controller: " . count($items) . "\n";

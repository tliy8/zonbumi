<?php

// Fix: Link existing products to catalog + rebuild index
$ctx = app('aimeos.context')->get();
$cm = \Aimeos\MShop::create($ctx, 'catalog');
$pm = \Aimeos\MShop::create($ctx, 'product');

$cat = $cm->search($cm->filter()->add('catalog.code', '==', 'home'))->first();
echo "Catalog: " . ($cat ? $cat->getCode() . " (ID:" . $cat->getId() . ")" : "NOT FOUND") . PHP_EOL;

$products = $pm->search($pm->filter());
echo "Products found: " . count($products) . PHP_EOL;

foreach ($products as $p) {
    echo $p->getCode() . " (ID:" . $p->getId() . ")" . PHP_EOL;
    try {
        $listItem = $cm->createListItem()->setRefId($p->getId());
        $cm->save($cat->addListItem('product', $listItem));
        echo "  -> linked to catalog" . PHP_EOL;
    } catch (\Exception $e) {
        echo "  -> " . $e->getMessage() . PHP_EOL;
    }
}

// Rebuild index
\Aimeos\MShop::create($ctx, 'index')->rebuild();
echo "Index rebuilt." . PHP_EOL;

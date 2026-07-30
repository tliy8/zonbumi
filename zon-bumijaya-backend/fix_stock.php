<?php
$ctx = app('aimeos.context')->get();
$pm = \Aimeos\MShop::create($ctx, 'product');
$sm = \Aimeos\MShop::create($ctx, 'stock');

foreach($pm->search($pm->filter()) as $p) {
    echo "Adding stock to " . $p->getCode() . " (ID: " . $p->getId() . ")\n";
    try {
        $data = [
            'stock.type' => 'default',
            'stock.stocklevel' => 100,
            'stock.prodid' => $p->getId(),
        ];
        $stockItem = $sm->create()->fromArray($data);
        $sm->save($stockItem);
        echo " -> Stock added\n";
    } catch (\Exception $e) {
        echo " -> Error: " . $e->getMessage() . "\n";
    }
}

// Update index
\Aimeos\MShop::create($ctx, 'index')->rebuild();
echo "Index rebuilt.\n";

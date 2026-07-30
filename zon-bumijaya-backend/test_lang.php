<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "Lang Path: " . lang_path() . "\n";
echo "Locale: " . app()->getLocale() . "\n";
echo "Translation: " . trans('lunarpanel::attributegroup.plural_label') . "\n";

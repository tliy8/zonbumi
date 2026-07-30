<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

DB::statement('DELETE FROM madmin_cache_tag');
DB::statement('DELETE FROM madmin_cache');
echo "madmin_cache cleared!\n";

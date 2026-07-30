<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$logs = DB::select('SELECT message FROM madmin_log ORDER BY id DESC LIMIT 5');
foreach ($logs as $log) {
    echo substr($log->message, 0, 300) . "\n-------------------\n";
}

<?php
$rows = \Illuminate\Support\Facades\DB::select('SELECT id, code, parentid, status FROM mshop_catalog');
foreach($rows as $row) {
    echo "ID: {$row->id} | Code: {$row->code} | Parent: {$row->parentid} | Status: {$row->status}\n";
}

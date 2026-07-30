<?php
$l = app('aimeos.context')->get()->locale();
echo 'Lang: ' . $l->getLanguageId() . "\n";
echo 'Curr: ' . $l->getCurrencyId() . "\n";
echo 'Site: ' . $l->getSiteId() . "\n";

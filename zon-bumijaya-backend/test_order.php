<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Lunar\Models\Currency;
use Lunar\Models\Channel;
use Lunar\Models\Order;
use Lunar\Models\OrderLine;
use Lunar\Base\ValueObjects\Cart\TaxBreakdown as LunarTaxBreakdown;
use Lunar\Base\ValueObjects\Cart\TaxBreakdownAmount;
use Lunar\DataTypes\Price;
use App\Models\User;

$user = User::first() ?? User::create(['name' => 'Test User', 'email' => 'test@example.com', 'password' => bcrypt('password')]);
$currency = Currency::where('default', true)->firstOrFail();
$channel = Channel::where('default', true)->firstOrFail();

$taxMinor = 293;

$orderTaxBreakdown = new LunarTaxBreakdown();
$orderTaxBreakdown->addAmount(
    new TaxBreakdownAmount(
        price: new Price($taxMinor, $currency),
        identifier: 'SST',
        description: 'SST 6%',
        percentage: 6.0
    )
);

$order = Order::create([
    'channel_id' => $channel->id,
    'reference' => 'ZB-TEST-' . rand(1000, 9999),
    'customer_reference' => 'USER-' . $user->id,
    'status' => 'payment-pending',
    'placed_at' => null,
    'sub_total' => 4890,
    'discount_total' => 0,
    'shipping_total' => 500,
    'tax_total' => $taxMinor,
    'total' => 5390,
    'currency_code' => $currency->code,
    'exchange_rate' => $currency->exchange_rate,
    'compare_currency_code' => $currency->code,
    'new_customer' => false,
    'notes' => null,
    'meta' => ['test' => true],
    'shipping_breakdown' => null,
    'discount_breakdown' => null,
    'tax_breakdown' => $orderTaxBreakdown,
]);

echo "ORDER CREATED SUCCESSFULLY! ID: " . $order->id . " Ref: " . $order->reference . "\n";

$lineTaxBreakdown = new LunarTaxBreakdown();
$lineTaxBreakdown->addAmount(
    new TaxBreakdownAmount(
        price: new Price($taxMinor, $currency),
        identifier: 'SST',
        description: 'SST 6%',
        percentage: 6.0
    )
);

$variant = Lunar\Models\ProductVariant::first();

$line = OrderLine::create([
    'order_id' => $order->id,
    'purchasable_type' => Lunar\Models\ProductVariant::class,
    'purchasable_id' => $variant ? $variant->id : 1,
    'type' => 'physical',
    'description' => 'Test Ribeye',
    'option' => null,
    'identifier' => 'ZBF-MEAT-001',
    'unit_price' => 4890,
    'unit_quantity' => 1,
    'quantity' => 1,
    'sub_total' => 4890,
    'discount_total' => 0,
    'tax_total' => $taxMinor,
    'total' => 4890,
    'tax_breakdown' => $lineTaxBreakdown,
    'meta' => ['product_id' => '1'],
]);

echo "ORDER LINE CREATED SUCCESSFULLY! Line ID: " . $line->id . "\n";

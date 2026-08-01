<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Lunar\Models\Cart;
use Lunar\Models\ProductVariant;
use Lunar\Models\Currency;
use Lunar\Models\Channel;
use Lunar\Actions\Carts\AddOrUpdatePurchasable;

class CartController extends Controller
{
    /**
     * Get or create the user's active cart.
     */
    private function getCart(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            abort(401, 'Unauthorized');
        }

        $cart = Cart::where('user_id', $user->id)->active()->first();

        if (!$cart) {
            $currency = Currency::getDefault() ?? Currency::first();
            $channel = Channel::getDefault() ?? Channel::first();
            
            $cart = Cart::create([
                'user_id' => $user->id,
                'currency_id' => $currency->id,
                'channel_id' => $channel->id,
            ]);
        }

        return $cart;
    }

    public function index(Request $request)
    {
        $cart = $this->getCart($request);
        $cart->calculate();

        return response()->json([
            'lines' => $cart->lines->map(function ($line) {
                return [
                    'id' => $line->id,
                    'variant_id' => $line->purchasable_id,
                    'quantity' => $line->quantity,
                    'total' => $line->total->decimal,
                    'subtotal' => $line->subTotal->decimal,
                    'currency' => $line->total->currency->code,
                    'product_title' => $line->purchasable->product->translateAttribute('name'),
                ];
            }),
            'total' => $cart->total->decimal,
            'subtotal' => $cart->subTotal->decimal,
            'tax' => $cart->taxTotal->decimal,
        ]);
    }

    public function add(Request $request)
    {
        $request->validate([
            'variant_id' => 'required|exists:lunar_product_variants,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $cart = $this->getCart($request);
        $variant = ProductVariant::find($request->variant_id);

        app(AddOrUpdatePurchasable::class)->execute(
            $cart,
            $variant,
            $request->quantity
        );

        $cart->calculate();

        return response()->json(['message' => 'Added to cart']);
    }

    public function checkout(Request $request)
    {
        $cart = $this->getCart($request);

        if ($cart->lines->isEmpty()) {
            return response()->json(['message' => 'Cart is empty'], 400);
        }

        $cart->calculate();

        // Convert Cart to Order (Lunar handles inventory deduction internally if configured)
        $order = $cart->createOrder();

        // Mark cart as completed
        $cart->update(['completed_at' => now()]);

        return response()->json([
            'message' => 'Checkout successful',
            'order_id' => $order->id,
            'total' => $order->total->decimal
        ]);
    }
}

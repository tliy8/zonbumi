<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Lunar\Models\Product;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CartController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart/add', [CartController::class, 'add']);
    Route::post('/checkout', [CartController::class, 'checkout']);
});

// A simple public API for the Next.js storefront to fetch products
Route::get('/products', function () {
    $products = Product::with(['variants.prices', 'media'])->get();

    $formatted = $products->map(function ($product) {
        $variant = $product->variants->first();
        $price = $variant ? $variant->prices->first() : null;
        $media = $product->media->first();

        // Accessing TranslatedText fields cleanly
        $nameField = $product->translateAttribute('name');
        $descField = $product->translateAttribute('description');

        $name = is_string($nameField) ? $nameField : (is_array($nameField) ? ($nameField['en'] ?? 'Unknown') : ($nameField->value ?? 'Unknown'));
        $description = is_string($descField) ? $descField : (is_array($descField) ? ($descField['en'] ?? '') : ($descField->value ?? ''));

        $mediaUrls = $product->media->map(function($m) { return $m->getUrl(); })->toArray();

        return [
            'id' => $product->id,
            'variant_id' => $variant ? $variant->id : null,
            'slug' => 'product-' . $product->id,
            'title' => $name,
            'desc' => strip_tags($description),
            'price' => $price ? $price->price->decimal : 0.00,
            'currency' => $price ? $price->currency->code : 'USD',
            'img' => !empty($mediaUrls) ? $mediaUrls[0] : null,
            'images' => $mediaUrls,
        ];
    });

    return response()->json([
        'data' => $formatted
    ]);
});

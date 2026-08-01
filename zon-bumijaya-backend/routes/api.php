<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Lunar\Models\Product;
use Lunar\Models\ProductVariant;
use Lunar\Models\Order;
use Lunar\Models\OrderLine;
use Lunar\Models\Currency;
use Lunar\Models\Channel;
use Lunar\Models\Customer;
use Lunar\Base\ValueObjects\Cart\TaxBreakdown as LunarTaxBreakdown;
use Lunar\Base\ValueObjects\Cart\TaxBreakdownAmount;
use Lunar\DataTypes\Price;
use App\Models\User;
use App\Models\Claim;
use App\Models\ProductLabel;
use App\Models\ProductLabelValue;

/*
|--------------------------------------------------------------------------
| ZonBumi Frozen Food E-Commerce API Routes
|--------------------------------------------------------------------------
*/

// ---------------------------------------------------------------------------
// AUTH ENDPOINTS (Sanctum Token-Based)
// ---------------------------------------------------------------------------

/**
 * POST /api/auth/register
 * Create a new customer account and return a Sanctum token.
 */
Route::post('/auth/register', function (Request $request) {
    $data = $request->validate([
        'name'                  => 'required|string|max:255',
        'email'                 => 'required|email|unique:users,email',
        'password'              => 'required|string|min:8|confirmed',
    ]);

    // Create the Laravel User record
    $user = User::create([
        'name'     => $data['name'],
        'email'    => $data['email'],
        'password' => Hash::make($data['password']),
    ]);

    // Create a linked Lunar Customer record
    $customer = Customer::create([
        'title'          => null,
        'first_name'     => explode(' ', $data['name'], 2)[0],
        'last_name'      => explode(' ', $data['name'], 2)[1] ?? '',
        'company_name'   => null,
        'tax_identifier' => null,
        'account_ref'    => 'USER-' . $user->id,
    ]);

    // Link user <-> Lunar customer via the polymorphic customer_user table
    // Lunar stores this as: customer_id, customerable_type, customerable_id
    $user->customers()->attach($customer->id);

    $token = $user->createToken('zonbumi-storefront')->plainTextToken;

    return response()->json([
        'success' => true,
        'message' => 'Account registered successfully. Welcome to Zon Bumijaya!',
        'token'   => $token,
        'user'    => [
            'id'          => $user->id,
            'name'        => $user->name,
            'email'       => $user->email,
            'customer_id' => $customer->id,
        ],
    ], 201);
});

/**
 * POST /api/auth/login
 * Authenticate a customer and return a Sanctum token.
 */
Route::post('/auth/login', function (Request $request) {
    $data = $request->validate([
        'email'    => 'required|email',
        'password' => 'required|string',
    ]);

    $user = User::where('email', $data['email'])->first();

    if (!$user || !Hash::check($data['password'], $user->password)) {
        throw ValidationException::withMessages([
            'email' => ['The email or password is incorrect.'],
        ]);
    }

    // Revoke previous storefront tokens to keep only one active session
    $user->tokens()->where('name', 'zonbumi-storefront')->delete();

    $token = $user->createToken('zonbumi-storefront')->plainTextToken;

    return response()->json([
        'success' => true,
        'message' => 'Login successful. Welcome back!',
        'token'   => $token,
        'user'    => [
            'id'    => $user->id,
            'name'  => $user->name,
            'email' => $user->email,
        ],
    ]);
});

/**
 * GET /api/auth/me
 * Return the currently authenticated user's profile.
 */
Route::middleware('auth:sanctum')->get('/auth/me', function (Request $request) {
    $user = $request->user();

    return response()->json([
        'success' => true,
        'user'    => [
            'id'    => $user->id,
            'name'  => $user->name,
            'email' => $user->email,
        ],
    ]);
});

/**
 * POST /api/auth/logout
 * Revoke the current Sanctum token.
 */
Route::middleware('auth:sanctum')->post('/auth/logout', function (Request $request) {
    $request->user()->currentAccessToken()->delete();

    return response()->json([
        'success' => true,
        'message' => 'Logged out successfully.',
    ]);
});

// ---------------------------------------------------------------------------
// STATIC / FALLBACK DATASET
// ---------------------------------------------------------------------------

/**
 * Static/Fallback dataset for ZonBumi Frozen Food Storefront
 */
function getFrozenFoodDataset() {
    return [
        [
            'id' => '1',
            'slug' => 'zbf-meat-001',
            'sku' => 'ZBF-MEAT-001',
            'title' => 'Premium Australian Frozen Beef Ribeye Steak',
            'desc' => 'Grain-fed Australian ribeye steak, vacuum sealed & flash-frozen at peak freshness to lock in natural juices and flavor.',
            'category' => 'frozen-meats',
            'categoryName' => 'Frozen Meats',
            'price' => 48.90,
            'currency' => 'MYR',
            'formattedPrice' => 'RM 48.90',
            'img' => 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=800&q=80',
            'storageTemp' => 'Frozen -18°C',
            'tempCode' => 'FROZEN',
            'halal' => true,
            'mesti' => true,
            'stock' => 45,
            'packSize' => '500g',
            'rating' => 4.9,
            'reviewsCount' => 38,
            'sstIncluded' => true,
            'ingredients' => '100% Australian Grain-Fed Beef Ribeye Cut.',
            'thawingInstructions' => 'Thaw in refrigerator at 0°C - 4°C for 8 to 12 hours before cooking. Do not refreeze after thawing.',
            'storageGuidelines' => 'Keep deep frozen at -18°C or below. Shelf life 12 months from packing date.',
            'variants' => [
                ['id' => 'v1', 'name' => '500g Pack (2 Cutlets)', 'price' => 48.90],
                ['id' => 'v2', 'name' => '1kg Family Pack (4 Cutlets)', 'price' => 92.00]
            ]
        ],
        [
            'id' => '2',
            'slug' => 'zbf-dim-001',
            'sku' => 'ZBF-DIM-001',
            'title' => 'Handmade Frozen Chicken & Shrimp Siew Mai',
            'desc' => 'Artisanal dim sum crafted with fresh chicken, succulent prawns, and mushroom filling wrapped in delicate egg pastry.',
            'category' => 'dim-sum-pau',
            'categoryName' => 'Dim Sum & Pau',
            'price' => 22.50,
            'currency' => 'MYR',
            'formattedPrice' => 'RM 22.50',
            'img' => 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80',
            'storageTemp' => 'Frozen -18°C',
            'tempCode' => 'FROZEN',
            'halal' => true,
            'mesti' => true,
            'stock' => 120,
            'packSize' => '20 pcs / 400g',
            'rating' => 4.8,
            'reviewsCount' => 64,
            'sstIncluded' => true,
            'ingredients' => 'Chicken Meat, Shrimp, Shiitake Mushroom, Wheat Flour, Sesame Oil, Egg, Salt, Natural Spices.',
            'thawingInstructions' => 'Steam directly from freezer for 10-12 minutes over boiling water until hot.',
            'storageGuidelines' => 'Store in freezer at -18°C or below. Expiry: 9 months.',
            'variants' => [
                ['id' => 'v3', 'name' => '20 pcs / 400g Pack', 'price' => 22.50],
                ['id' => 'v4', 'name' => '50 pcs Bulk Value Pack', 'price' => 52.00]
            ]
        ],
        [
            'id' => '3',
            'slug' => 'zbf-sea-001',
            'sku' => 'ZBF-SEA-001',
            'title' => 'Frozen Norwegian Salmon Fillet Portion',
            'desc' => 'Sustainably farmed Atlantic salmon fillet from cold Norwegian fjords, skin-on, boneless, and individually quick-frozen.',
            'category' => 'frozen-seafood',
            'categoryName' => 'Frozen Seafood',
            'price' => 36.00,
            'currency' => 'MYR',
            'formattedPrice' => 'RM 36.00',
            'img' => 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
            'storageTemp' => 'Frozen -18°C',
            'tempCode' => 'FROZEN',
            'halal' => true,
            'mesti' => true,
            'stock' => 60,
            'packSize' => '300g',
            'rating' => 4.9,
            'reviewsCount' => 42,
            'sstIncluded' => true,
            'ingredients' => '100% Norwegian Atlantic Salmon Fillet.',
            'thawingInstructions' => 'Submerge sealed pack in cool water for 20 mins or defrost in chiller overnight.',
            'storageGuidelines' => 'Keep deep frozen at -18°C or below. Use within 24 hours after thawing.',
            'variants' => [
                ['id' => 'v5', 'name' => '300g Single Portion', 'price' => 36.00],
                ['id' => 'v6', 'name' => '600g Twin Pack', 'price' => 68.00]
            ]
        ],
        [
            'id' => '4',
            'slug' => 'zbf-dim-002',
            'sku' => 'ZBF-DIM-002',
            'title' => 'Golden Egg Yolk Custard Pau (Liu Sha Pau)',
            'desc' => 'Fluffy steamed buns stuffed with rich, flowing salted egg yolk custard filling.',
            'category' => 'dim-sum-pau',
            'categoryName' => 'Dim Sum & Pau',
            'price' => 18.90,
            'currency' => 'MYR',
            'formattedPrice' => 'RM 18.90',
            'img' => 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=800&q=80',
            'storageTemp' => 'Frozen -18°C',
            'tempCode' => 'FROZEN',
            'halal' => true,
            'mesti' => true,
            'stock' => 85,
            'packSize' => '10 pcs / 350g',
            'rating' => 4.7,
            'reviewsCount' => 29,
            'sstIncluded' => true,
            'ingredients' => 'Wheat Flour, Salted Egg Yolk, Butter, Condensed Milk, Sugar, Yeast.',
            'thawingInstructions' => 'Steam without defrosting for 8 minutes over rapid boiling steam.',
            'storageGuidelines' => 'Keep frozen at -18°C or below.',
            'variants' => [
                ['id' => 'v7', 'name' => '10 pcs Pack', 'price' => 18.90]
            ]
        ],
        [
            'id' => '5',
            'slug' => 'zbf-meat-002',
            'sku' => 'ZBF-MEAT-002',
            'title' => 'Marinated Korean BBQ Beef Short Ribs (Galbi)',
            'desc' => 'Tender sliced beef short ribs steeped in authentic soy-sesame Korean marinade.',
            'category' => 'frozen-meats',
            'categoryName' => 'Frozen Meats',
            'price' => 54.00,
            'currency' => 'MYR',
            'formattedPrice' => 'RM 54.00',
            'img' => 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
            'storageTemp' => 'Frozen -18°C',
            'tempCode' => 'FROZEN',
            'halal' => true,
            'mesti' => true,
            'stock' => 30,
            'packSize' => '600g',
            'rating' => 4.9,
            'reviewsCount' => 51,
            'sstIncluded' => true,
            'ingredients' => 'Beef Short Ribs, Soy Sauce, Garlic, Sesame Oil, Pear Juice, Sugar, Black Pepper.',
            'thawingInstructions' => 'Defrost thoroughly in refrigerator before grilling or pan-searing.',
            'storageGuidelines' => 'Keep deep frozen at -18°C or below.',
            'variants' => [
                ['id' => 'v8', 'name' => '600g Pack', 'price' => 54.00]
            ]
        ],
        [
            'id' => '6',
            'slug' => 'zbf-sea-002',
            'sku' => 'ZBF-SEA-002',
            'title' => 'Frozen Jumbo Black Tiger Prawns 16/20',
            'desc' => 'Wild-caught black tiger prawns, peeled and deveined with tail-on, crisp texture.',
            'category' => 'frozen-seafood',
            'categoryName' => 'Frozen Seafood',
            'price' => 42.00,
            'currency' => 'MYR',
            'formattedPrice' => 'RM 42.00',
            'img' => 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=800&q=80',
            'storageTemp' => 'Frozen -18°C',
            'tempCode' => 'FROZEN',
            'halal' => true,
            'mesti' => true,
            'stock' => 75,
            'packSize' => '500g',
            'rating' => 4.8,
            'reviewsCount' => 33,
            'sstIncluded' => true,
            'ingredients' => 'Black Tiger Prawns, Water Protective Glaze (5%).',
            'thawingInstructions' => 'Rinse under cold running water for 5 minutes until ice glaze melts.',
            'storageGuidelines' => 'Store at -18°C or below.',
            'variants' => [
                ['id' => 'v9', 'name' => '500g (Approx 16-20 Prawns)', 'price' => 42.00]
            ]
        ],
        [
            'id' => '7',
            'slug' => 'zbf-meal-001',
            'sku' => 'ZBF-MEAL-001',
            'title' => 'Ready-to-Heat Nasi Lemak Sambal Sotong Set',
            'desc' => 'Fragrant coconut rice accompanied by spicy cuttlefish sambal, roasted peanuts, and anchovies in a microwaveable pouch.',
            'category' => 'ready-meals',
            'categoryName' => 'Ready Meals & Desserts',
            'price' => 16.80,
            'currency' => 'MYR',
            'formattedPrice' => 'RM 16.80',
            'img' => 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
            'storageTemp' => 'Chilled 0-4°C',
            'tempCode' => 'CHILLED',
            'halal' => true,
            'mesti' => true,
            'stock' => 90,
            'packSize' => '450g',
            'rating' => 4.6,
            'reviewsCount' => 18,
            'sstIncluded' => true,
            'ingredients' => 'Basmati Rice, Coconut Milk, Cuttlefish, Chili, Onion, Tamarind, Peanuts, Anchovies.',
            'thawingInstructions' => 'Heat in microwave for 3-4 minutes on high setting or steam pouch for 8 minutes.',
            'storageGuidelines' => 'Store in chiller at 0-4°C.',
            'variants' => [
                ['id' => 'v10', 'name' => 'Single Bento Set (450g)', 'price' => 16.80]
            ]
        ],
        [
            'id' => '8',
            'slug' => 'zbf-dess-001',
            'sku' => 'ZBF-DESS-001',
            'title' => 'Premium Frozen Musang King Durian Pulp',
            'desc' => '100% pure Raub Musang King durian pulp, seedless, creamy texture with rich bittersweet aroma.',
            'category' => 'ready-meals',
            'categoryName' => 'Ready Meals & Desserts',
            'price' => 68.00,
            'currency' => 'MYR',
            'formattedPrice' => 'RM 68.00',
            'img' => 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
            'storageTemp' => 'Frozen -18°C',
            'tempCode' => 'FROZEN',
            'halal' => true,
            'mesti' => true,
            'stock' => 50,
            'packSize' => '400g',
            'rating' => 5.0,
            'reviewsCount' => 88,
            'sstIncluded' => true,
            'ingredients' => '100% Pure Musang King Durian Flesh.',
            'thawingInstructions' => 'Thaw at room temperature for 15-20 minutes for ideal creamy consistency.',
            'storageGuidelines' => 'Keep deep frozen at -18°C.',
            'variants' => [
                ['id' => 'v11', 'name' => '400g Sealed Tray', 'price' => 68.00]
            ]
        ]
    ];
}

// ---------------------------------------------------------------------------
// PRODUCT & CATALOG ENDPOINTS
// ---------------------------------------------------------------------------

/**
 * GET /api/products
 * Fetch products list (from Lunar DB if available, otherwise static dataset)
 */
Route::get('/products', function (Request $request) {
    try {
        if (class_exists(Product::class)) {
            $dbProducts = Product::with(['variants.prices', 'media'])->get();
            if ($dbProducts->count() > 0) {
                $formatted = $dbProducts->map(function ($product) {
                    $variant = $product->variants->first();
                    $price = $variant ? $variant->prices->first() : null;
                    $media = $product->media->first();

                    $nameField = $product->translateAttribute('name');
                    $descField = $product->translateAttribute('description');

                    $name = is_string($nameField) ? $nameField : (is_array($nameField) ? ($nameField['en'] ?? 'Product') : ($nameField->value ?? 'Product'));
                    $desc = is_string($descField) ? $descField : (is_array($descField) ? ($descField['en'] ?? '') : ($descField->value ?? ''));

                    // Dynamic stock
                    $stock = $variant ? $variant->stock : 0;

                    // Load dynamic labels/values linked through product_label_value pivot table
                    $labelValueIds = Illuminate\Support\Facades\DB::table('product_label_value')
                        ->where('product_id', $product->id)
                        ->pluck('label_value_id');

                    $labelValues = App\Models\ProductLabelValue::whereIn('id', $labelValueIds)
                        ->with('label')
                        ->get();

                    // Defaults
                    $category = 'frozen-meats';
                    $storageTemp = 'Frozen (-18°C Deep Frozen)';
                    $tempCode = 'FROZEN';
                    $halal = false;
                    $mesti = false;

                    foreach ($labelValues as $lv) {
                        $labelHandle = $lv->label->handle ?? '';
                        if ($labelHandle === 'category') {
                            $category = $lv->handle;
                        } elseif ($labelHandle === 'storage_temp') {
                            $tempCode = $lv->handle; // FROZEN or CHILLED
                            $storageTemp = $lv->value;
                        } elseif ($labelHandle === 'certifications') {
                            if ($lv->handle === 'halal') {
                                $halal = true;
                            } elseif ($lv->handle === 'mesti') {
                                $mesti = true;
                            }
                        }
                    }

                    return [
                        'id'           => (string) $product->id,
                        'slug'         => 'product-' . $product->id,
                        'sku'          => $variant ? $variant->sku : ('ZBF-' . str_pad($product->id, 3, '0', STR_PAD_LEFT)),
                        'title'        => $name,
                        'desc'         => strip_tags($desc),
                        'price'        => $price ? floatval($price->price->decimal) : 25.00,
                        'currency'     => 'MYR',
                        'formattedPrice' => 'RM ' . number_format($price ? floatval($price->price->decimal) : 25.00, 2),
                        'img'          => $media ? $media->getUrl() : 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=800&q=80',
                        'storageTemp'  => $storageTemp,
                        'tempCode'     => $tempCode,
                        'halal'        => $halal,
                        'mesti'        => $mesti,
                        'stock'        => $stock,
                        'packSize'     => $variant && isset($variant->unit_quantity) ? ($variant->unit_quantity . 'g') : '500g',
                        'rating'       => 4.8,
                        'reviewsCount' => 25,
                        'sstIncluded'  => true,
                        'category'     => $category,
                    ];
                });

                return response()->json([
                    'success' => true,
                    'data'    => $formatted,
                ]);
            }
        }
    } catch (\Throwable $e) {
        Log::warning('Lunar DB query failed, serving static frozen food dataset: ' . $e->getMessage());
    }

    $dataset = getFrozenFoodDataset();

    if ($request->has('category') && $request->category !== 'all') {
        $dataset = array_values(array_filter($dataset, function ($item) use ($request) {
            return $item['category'] === $request->category;
        }));
    }

    return response()->json([
        'success' => true,
        'data'    => $dataset,
    ]);
});

/**
 * GET /api/products/{id_or_slug}
 * Fetch single product details
 */
Route::get('/products/{id_or_slug}', function ($id_or_slug) {
    $cleanSlug = strtolower(trim($id_or_slug));

    // Try Lunar DB first if available
    try {
        if (class_exists(Product::class)) {
            $dbProducts = Product::with(['variants.prices', 'media'])->get();
            if ($dbProducts->count() > 0) {
                $foundDb = $dbProducts->first(function($p) use ($cleanSlug, $id_or_slug) {
                    return (string)$p->id === $id_or_slug || 
                           'product-' . $p->id === $cleanSlug ||
                           (string)$p->id === str_replace('product-', '', $cleanSlug);
                });

                if ($foundDb) {
                    $variant = $foundDb->variants->first();
                    $price = $variant ? $variant->prices->first() : null;
                    $media = $foundDb->media->first();

                    $nameField = $foundDb->translateAttribute('name');
                    $descField = $foundDb->translateAttribute('description');
                    $name = is_string($nameField) ? $nameField : (is_array($nameField) ? ($nameField['en'] ?? 'Product') : ($nameField->value ?? 'Product'));
                    $desc = is_string($descField) ? $descField : (is_array($descField) ? ($descField['en'] ?? '') : ($descField->value ?? ''));

                    // Dynamic stock
                    $stock = $variant ? $variant->stock : 0;

                    // Load dynamic labels/values linked through product_label_value pivot table
                    $labelValueIds = Illuminate\Support\Facades\DB::table('product_label_value')
                        ->where('product_id', $foundDb->id)
                        ->pluck('label_value_id');

                    $labelValues = App\Models\ProductLabelValue::whereIn('id', $labelValueIds)
                        ->with('label')
                        ->get();

                    // Defaults
                    $category = 'frozen-meats';
                    $storageTemp = 'Frozen (-18°C Deep Frozen)';
                    $tempCode = 'FROZEN';
                    $halal = false;
                    $mesti = false;

                    foreach ($labelValues as $lv) {
                        $labelHandle = $lv->label->handle ?? '';
                        if ($labelHandle === 'category') {
                            $category = $lv->handle;
                        } elseif ($labelHandle === 'storage_temp') {
                            $tempCode = $lv->handle; // FROZEN or CHILLED
                            $storageTemp = $lv->value;
                        } elseif ($labelHandle === 'certifications') {
                            if ($lv->handle === 'halal') {
                                        $halal = true;
                            } elseif ($lv->handle === 'mesti') {
                                        $mesti = true;
                            }
                        }
                    }

                    return response()->json([
                        'success' => true,
                        'data' => [
                            'id'           => (string) $foundDb->id,
                            'slug'         => 'product-' . $foundDb->id,
                            'sku'          => $variant ? $variant->sku : ('ZBF-' . str_pad($foundDb->id, 3, '0', STR_PAD_LEFT)),
                            'title'        => $name,
                            'desc'         => strip_tags($desc),
                            'price'        => $price ? floatval($price->price->decimal) : 25.00,
                            'currency'     => 'MYR',
                            'formattedPrice' => 'RM ' . number_format($price ? floatval($price->price->decimal) : 25.00, 2),
                            'img'          => $media ? $media->getUrl() : 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=800&q=80',
                            'storageTemp'  => $storageTemp,
                            'tempCode'     => $tempCode,
                            'halal'        => $halal,
                            'mesti'        => $mesti,
                            'stock'        => $stock,
                            'packSize'     => $variant && isset($variant->unit_quantity) ? ($variant->unit_quantity . 'g') : '500g',
                            'rating'       => 4.8,
                            'reviewsCount' => 25,
                            'sstIncluded'  => true,
                            'category'     => $category,
                        ]
                    ]);
                }
            }
        }
    } catch (\Throwable $e) {
        Log::warning('Lunar DB query for product detail failed: ' . $e->getMessage());
    }

    // Search static dataset
    $dataset = getFrozenFoodDataset();
    $found = null;

    // Check exact id, slug, sku, or product-{id}
    $targetId = str_replace('product-', '', $cleanSlug);

    foreach ($dataset as $item) {
        if (
            $item['id'] === $id_or_slug ||
            $item['id'] === $targetId ||
            strtolower($item['slug']) === $cleanSlug ||
            strtolower($item['sku']) === $cleanSlug
        ) {
            $found = $item;
            break;
        }
    }

    if (!$found) {
        // Match by index if numeric
        if (is_numeric($targetId)) {
            $idx = intval($targetId) - 1;
            if (isset($dataset[$idx])) {
                $found = $dataset[$idx];
            }
        }
    }

    if (!$found) {
        $found = $dataset[0];
    }

    return response()->json([
        'success' => true,
        'data'    => $found,
    ]);
});

/**
 * GET /api/categories
 * Fetch categories from the "category" product label in DB.
 * Returns an error response if no categories have been configured yet.
 */
Route::get('/categories', function () {
    $categoryLabel = ProductLabel::where('handle', 'category')
        ->with('values')
        ->first();

    if (!$categoryLabel || $categoryLabel->values->isEmpty()) {
        return response()->json([
            'success' => false,
            'error'   => 'No categories configured yet. Please add a label with handle "category" and its values in the admin panel at /lunar.',
            'data'    => [],
        ], 404);
    }

    $presets = [
        'frozen-meats' => [
            'desc' => 'Premium Australian beef cutlets, marinated Galbi, poultry & lamb.',
            'img'  => 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=800&q=80',
        ],
        'dim-sum-pau' => [
            'desc' => 'Handmade Siew Mai, Har Gow, Golden Custard Pau & Dumplings.',
            'img'  => 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80',
        ],
        'frozen-seafood' => [
            'desc' => 'Norwegian salmon fillets, jumbo black tiger prawns & squid rings.',
            'img'  => 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
        ],
        'ready-meals' => [
            'desc' => 'Ready-to-heat bentos, Nasi Lemak Sambal Sotong & Raub Musang King pulp.',
            'img'  => 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
        ],
    ];

    $data = $categoryLabel->values->map(function ($v) use ($presets) {
        $preset = $presets[$v->handle] ?? [
            'desc' => "Explore our fresh selection of {$v->value}.",
            'img'  => 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
        ];

        return [
            'id'        => $v->handle,
            'slug'      => $v->handle,
            'name'      => $v->value,
            'desc'      => $preset['desc'],
            'img'       => $preset['img'],
            'itemCount' => 0, // Will be computed or updated dynamically
        ];
    })->values();

    return response()->json([
        'success' => true,
        'data'    => $data,
    ]);
});

/**
 * GET /api/labels
 * Fetch ALL product labels (Category, Storage Temp, Certifications, etc.) with their values.
 * Returns an error response if no labels have been configured yet.
 */
Route::get('/labels', function () {
    $labels = ProductLabel::with('values')->get();

    if ($labels->isEmpty()) {
        return response()->json([
            'success' => false,
            'error'   => 'No filter labels configured yet. Please add labels in the admin panel at /admin/product-labels.',
            'data'    => [],
        ], 404);
    }

    $data = $labels->map(fn($label) => [
        'id'     => $label->id,
        'name'   => $label->name,
        'handle' => $label->handle,
        'values' => $label->values->map(fn($v) => [
            'id'     => $v->id,
            'value'  => $v->value,
            'handle' => $v->handle,
        ])->values(),
    ]);

    return response()->json([
        'success' => true,
        'data'    => $data,
    ]);
});

/**
 * POST /api/postcodes/check
 * Verify 5-digit Malaysian postcode serviceability
 */
Route::post('/postcodes/check', function (Request $request) {
    $postcode = trim($request->input('postcode', ''));

    if (!preg_match('/^\d{5}$/', $postcode)) {
        return response()->json([
            'success'     => false,
            'serviceable' => false,
            'message'     => 'Please enter a valid 5-digit Malaysian postcode (e.g., 50000 or 81800).',
        ], 400);
    }

    $codeInt = intval($postcode);

    $isServiceable = (
        ($codeInt >= 40000 && $codeInt <= 68999) ||   // Klang Valley / KL / Selangor
        ($codeInt >= 80000 && $codeInt <= 86999) ||   // Johor
        ($codeInt >= 10000 && $codeInt <= 14999) ||   // Penang
        ($codeInt >= 30000 && $codeInt <= 34999) ||   // Perak (Ipoh)
        ($codeInt >= 75000 && $codeInt <= 78999)      // Melaka
    );

    if ($isServiceable) {
        return response()->json([
            'success'               => true,
            'serviceable'           => true,
            'postcode'              => $postcode,
            'message'               => "Great news! Cold-chain delivery (-18°C refrigerated fleet) is available in postcode {$postcode}.",
            'estimatedDelivery'     => '1-2 Business Days',
            'freeDeliveryThreshold' => 150.00,
        ]);
    }

    return response()->json([
        'success'     => true,
        'serviceable' => false,
        'postcode'    => $postcode,
        'message'     => "Sorry, cold-chain delivery is not currently available in postcode {$postcode}. We are expanding soon!",
    ]);
});

// ---------------------------------------------------------------------------
// ORDER ENDPOINT — requires auth
// ---------------------------------------------------------------------------

/**
 * POST /api/orders
 * Submit a customer order. Persists a real Lunar Order + OrderLines to DB.
 * Requires: Authorization: Bearer <sanctum-token>
 */
Route::middleware('auth:sanctum')->post('/orders', function (Request $request) {
    $data = $request->validate([
        'recipientName'     => 'required|string',
        'phone'             => 'required|string',
        'address'           => 'required|string',
        'postcode'          => 'required|string',
        'city'              => 'nullable|string',
        'state'             => 'nullable|string',
        'deliveryDate'      => 'required|string',
        'timeSlot'          => 'required|string',
        'items'             => 'required|array|min:1',
        'items.*.id'        => 'required|string',
        'items.*.sku'       => 'required|string',
        'items.*.title'     => 'required|string',
        'items.*.price'     => 'required|numeric',
        'items.*.quantity'  => 'nullable|integer|min:1',
        'items.*.qty'       => 'nullable|integer|min:1',
        'packagingSurcharge' => 'boolean',
        'subtotal'          => 'required|numeric',
        'deliveryFee'       => 'nullable|numeric',
        'total'             => 'required|numeric',
    ]);

    $user     = $request->user();
    $currency = Currency::where('default', true)->firstOrFail();
    $channel  = Channel::where('default', true)->firstOrFail();

    // Lunar stores prices as integers (minor units: sen for MYR)
    // e.g. RM 48.90 → 4890 sen
    $toMinorUnits = fn(float $amount): int => (int) round($amount * (10 ** $currency->decimal_places));

    $subtotalMinor  = $toMinorUnits((float) $data['subtotal']);
    $deliveryMinor  = $toMinorUnits((float) ($data['deliveryFee'] ?? 0.00));
    $packagingMinor = !empty($data['packagingSurcharge']) ? $toMinorUnits(5.00) : 0;
    $totalMinor     = $toMinorUnits((float) $data['total']);

    // Tax at 6% SST (informational — included in price, not added on top)
    $taxMinor = (int) round($subtotalMinor * 0.06);

    // Build Lunar TaxBreakdown object for order
    $orderTaxBreakdown = new LunarTaxBreakdown();
    $orderTaxBreakdown->addAmount(
        new TaxBreakdownAmount(
            price: new Price($taxMinor, $currency),
            identifier: 'SST',
            description: 'SST 6%',
            percentage: 6.0
        )
    );

    // Generate a human-readable reference like ZB-20260731-4821
    $reference = 'ZB-' . date('Ymd') . '-' . rand(1000, 9999);

    // Build the Lunar Order record
    $order = Order::create([
        'channel_id'        => $channel->id,
        'reference'         => $reference,
        'customer_reference' => 'USER-' . $user->id,
        'status'            => 'payment-pending',
        'placed_at'         => now(),
        'sub_total'         => $subtotalMinor,
        'discount_total'    => 0,
        'shipping_total'    => $deliveryMinor + $packagingMinor,
        'tax_total'         => $taxMinor,
        'total'             => $totalMinor,
        'currency_code'     => $currency->code,
        'exchange_rate'     => $currency->exchange_rate,
        'compare_currency_code' => $currency->code,
        'new_customer'      => false,
        'notes'             => null,
        'meta'              => [
            'recipient_name'     => $data['recipientName'],
            'phone'              => $data['phone'],
            'delivery_address'   => $data['address'],
            'postcode'           => $data['postcode'],
            'city'               => $data['city'] ?? null,
            'state'              => $data['state'] ?? null,
            'delivery_date'      => $data['deliveryDate'],
            'time_slot'          => $data['timeSlot'],
            'packaging_surcharge' => !empty($data['packagingSurcharge']),
            'user_id'            => $user->id,
            'user_email'         => $user->email,
        ],
        'shipping_breakdown' => null,
        'discount_breakdown' => null,
        'tax_breakdown'      => $orderTaxBreakdown,
    ]);

    // Create OrderLine rows for each cart item
    foreach ($data['items'] as $item) {
        $itemQty    = (int) ($item['quantity'] ?? $item['qty'] ?? 1);
        $unitMinor  = $toMinorUnits((float) $item['price']);
        $lineMinor  = $unitMinor * $itemQty;
        $lineTax    = (int) round($lineMinor * 0.06);

        $lineTaxBreakdown = new LunarTaxBreakdown();
        $lineTaxBreakdown->addAmount(
            new TaxBreakdownAmount(
                price: new Price($lineTax, $currency),
                identifier: 'SST',
                description: 'SST 6%',
                percentage: 6.0
            )
        );

        $purchasableId = is_numeric($item['id']) ? (int) $item['id'] : 1;

        // Decrement product variant stock
        $variant = ProductVariant::find($purchasableId);
        if ($variant) {
            $variant->decrement('stock', $itemQty);
        }

        OrderLine::create([
            'order_id'        => $order->id,
            'purchasable_type' => ProductVariant::class,
            'purchasable_id'  => $purchasableId,
            'type'            => 'physical',
            'description'     => $item['title'],
            'option'          => null,
            'identifier'      => $item['sku'],
            'unit_price'      => $unitMinor,
            'unit_quantity'   => 1,
            'quantity'        => $itemQty,
            'sub_total'       => $lineMinor,
            'discount_total'  => 0,
            'tax_total'       => $lineTax,
            'total'           => $lineMinor,
            'tax_breakdown'   => $lineTaxBreakdown,
            'meta'            => ['product_id' => $item['id']],
        ]);
    }

    Log::info("LUNAR ORDER PERSISTED: {$reference} (ID #{$order->id})", [
        'order_id'  => $order->id,
        'user_id'   => $user->id,
        'user_email' => $user->email,
        'total_myr' => 'RM ' . number_format($data['total'], 2),
        'items'     => count($data['items']),
    ]);

    return response()->json([
        'success'  => true,
        'orderId'  => $reference,
        'dbId'     => $order->id,
        'message'  => 'Order submitted successfully! Please complete your bank transfer to confirm.',
        'deliveryDate' => $data['deliveryDate'],
        'timeSlot'     => $data['timeSlot'],
        'total'        => $data['total'],
        'bankDetails'  => [
            'bank'          => 'Maybank Berhad',
            'accountName'   => 'Zon Bumijaya Enterprise',
            'accountNumber' => '5140-1234-8899',
            'reference'     => $reference,
        ],
    ], 201);
});

// ---------------------------------------------------------------------------
// CLAIMS ENDPOINT
// ---------------------------------------------------------------------------

/**
 * POST /api/claims
 * Submit defrost damage claim
 */
Route::post('/claims', function (Request $request) {
    $data = $request->validate([
        'orderId'        => 'required|string',
        'customerName'   => 'required|string',
        'email'          => 'required|email',
        'itemSku'        => 'required|string',
        'conditionNotes' => 'required|string',
    ]);

    $claimId = 'CLAIM-' . rand(10000, 99999);

    $claim = Claim::create([
        'claim_id'        => $claimId,
        'order_id'        => $data['orderId'],
        'customer_name'   => $data['customerName'],
        'email'           => $data['email'],
        'item_sku'        => $data['itemSku'],
        'condition_notes' => $data['conditionNotes'],
        'status'          => 'pending',
    ]);

    Log::info("DEFROST DAMAGE CLAIM PERSISTED: {$claimId} (DB #{$claim->id})", [
        'claim_id' => $claimId,
        'order_id' => $data['orderId'],
        'customer' => $data['customerName'],
        'email'    => $data['email'],
    ]);

    return response()->json([
        'success' => true,
        'claimId' => $claimId,
        'dbId'    => $claim->id,
        'message' => "Claim {$claimId} submitted successfully. Our Quality Control team will review your report within 24 hours.",
    ]);
});

<?php

namespace App\Providers;

use App\Filament\Extensions\ProductLabelEditExtension;
use App\Filament\Resources\ProductTypeResource as CustomProductTypeResource;
use Illuminate\Validation\Rules\Password;
use Illuminate\Support\ServiceProvider;
use Lunar\Admin\Filament\Resources\ProductResource\Pages\EditProduct;
use Lunar\Admin\Filament\Resources\ProductTypeResource as LunarProductTypeResource;
use Lunar\Admin\LunarPanelManager;
use Lunar\Admin\Support\Facades\LunarPanel;
use ReflectionClass;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        // Replace Lunar's default ProductTypeResource with our CustomProductTypeResource
        // so that "Product Types" is permanently displayed as a top-level item in the left navigation
        // under "Product Catalog" and never disappears/nests under Products.
        $ref = new ReflectionClass(LunarPanelManager::class);
        if ($ref->hasProperty('resources')) {
            $prop = $ref->getProperty('resources');
            $prop->setAccessible(true);
            $resources = $prop->getValue();
            $key = array_search(LunarProductTypeResource::class, $resources);
            if ($key !== false) {
                $resources[$key] = CustomProductTypeResource::class;
                $prop->setValue(null, $resources);
            }
        }

        LunarPanel::panel(function ($panel) {
            return $panel
                ->brandName('Zonbumi Store')
                ->brandLogo(null)
                ->darkModeBrandLogo(null)
                ->discoverResources(in: app_path('Filament/Resources'), for: 'App\Filament\Resources')
                ->discoverPages(in: app_path('Filament/Pages'), for: 'App\Filament\Pages');
        })->register();
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        Password::defaults(function () {
            $rule = Password::min(8);
            return $this->app->isProduction() ? $rule->mixedCase()->uncompromised() : $rule;
        });

        // Extend the Lunar Product Edit page with a Filter Labels section
        // This lets admins assign Category, Storage Temp, Certifications, etc. per product
        LunarPanel::extensions([
            EditProduct::class => [
                ProductLabelEditExtension::class,
            ],
        ]);
    }
}

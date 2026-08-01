<?php

namespace App\Filament\Resources;

use Lunar\Admin\Filament\Resources\ProductTypeResource as LunarProductTypeResource;

class ProductTypeResource extends LunarProductTypeResource
{
    /**
     * Set navigation parent item to null so Product Types stays permanently visible
     * in the left navigation bar under "Product Catalog" instead of nesting/disappearing under Products.
     */
    public static function getNavigationParentItem(): ?string
    {
        return null;
    }
}

<?php

namespace App\Filament\Extensions;

use App\Models\ProductLabel;
use App\Models\ProductLabelValue;
use Filament\Forms\Components\CheckboxList;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Lunar\Admin\Support\Extending\EditPageExtension;

/**
 * Extends the Lunar Product Edit page to add a "Filter Labels" section.
 * This allows admins to assign category, storage temp, certifications etc.
 * to each product individually from the Lunar admin panel.
 */
class ProductLabelEditExtension extends EditPageExtension
{
    /**
     * Append our label assignment section to the Lunar product form.
     */
    public function extendForm(Schema $schema): Schema
    {
        $labels = ProductLabel::with('values')->get();

        if ($labels->isEmpty()) {
            return $schema;
        }

        // Build one CheckboxList per label (e.g. Category, Storage Temp, etc.)
        $components = $labels->map(function (ProductLabel $label) {
            $options = $label->values->pluck('value', 'id')->toArray();

            return CheckboxList::make("label_{$label->handle}")
                ->label($label->name)
                ->options($options)
                ->columns(2)
                ->dehydrated(false); // We handle save ourselves in afterUpdate
        })->toArray();

        // Wrap all checkboxlists in a dedicated section
        $section = Section::make('🏷️ Filter Labels')
            ->description('Assign filter labels (Category, Storage Temp, Certifications, etc.) to this product. These labels drive the shop filters and product listing.')
            ->schema($components)
            ->collapsible()
            ->columnSpanFull();

        return $schema->components([
            ...$schema->getComponents(),
            $section,
        ]);
    }

    /**
     * Pre-fill the form with the product's existing label selections.
     */
    public function beforeFill(array $data): array
    {
        // The record is available via $this->caller->record on an Edit page
        if (! $this->caller || ! property_exists($this->caller, 'record')) {
            return $data;
        }

        $product = $this->caller->record;
        if (! $product || ! $product->exists) {
            return $data;
        }

        // Load existing label value IDs for this product from the pivot table
        $assignedValueIds = DB::table('product_label_value')
            ->where('product_id', $product->id)
            ->pluck('label_value_id')
            ->toArray();

        // Group them by label handle to pre-fill each CheckboxList
        $labels = ProductLabel::with('values')->get();
        foreach ($labels as $label) {
            $selectedForLabel = $label->values
                ->pluck('id')
                ->intersect($assignedValueIds)
                ->values()
                ->toArray();

            $data["label_{$label->handle}"] = $selectedForLabel;
        }

        return $data;
    }

    /**
     * After the product is saved, sync the pivot table with chosen label values.
     */
    public function afterUpdate(Model $record, array $data): Model
    {
        $labels = ProductLabel::with('values')->get();
        $newPivotRows = [];

        foreach ($labels as $label) {
            $key = "label_{$label->handle}";
            $selectedIds = $data[$key] ?? [];

            // Collect chosen value IDs for this label
            foreach ((array) $selectedIds as $valueId) {
                if (ProductLabelValue::where('id', $valueId)->where('label_id', $label->id)->exists()) {
                    $newPivotRows[] = $valueId;
                }
            }
        }

        // Get ALL value IDs that belong to any of our labels (so we only touch our own)
        $allLabelValueIds = ProductLabelValue::whereIn(
            'label_id',
            $labels->pluck('id')
        )->pluck('id')->toArray();

        // Delete existing assignments for this product (only for managed labels)
        DB::table('product_label_value')
            ->where('product_id', $record->id)
            ->whereIn('label_value_id', $allLabelValueIds)
            ->delete();

        // Insert fresh assignments
        foreach ($newPivotRows as $valueId) {
            DB::table('product_label_value')->insert([
                'product_id'    => $record->id,
                'label_value_id' => $valueId,
                'created_at'    => now(),
                'updated_at'    => now(),
            ]);
        }

        return $record;
    }
}

<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ProductLabelResource\Pages;
use App\Models\ProductLabel;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Enums\FontWeight;
use Filament\Tables;
use Filament\Tables\Table;

class ProductLabelResource extends Resource
{
    protected static ?string $model = ProductLabel::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-tag';

    protected static string|\UnitEnum|null $navigationGroup = 'Product Catalog';

    protected static ?string $navigationLabel = 'Filter Labels';

    protected static ?int $navigationSort = 2;

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')
                    ->label('Label Name')
                    ->placeholder('e.g. Category, Storage Temp, Certifications')
                    ->required()
                    ->maxLength(255),
                TextInput::make('handle')
                    ->label('Handle (URL-safe key)')
                    ->placeholder('e.g. category, storage_temp, certifications')
                    ->required()
                    ->unique(ignoreRecord: true)
                    ->maxLength(255),
                Repeater::make('values')
                    ->label('Values')
                    ->relationship('values')
                    ->schema([
                        TextInput::make('value')
                            ->label('Display Value')
                            ->placeholder('e.g. Frozen Meats')
                            ->required(),
                        TextInput::make('handle')
                            ->label('Handle')
                            ->placeholder('e.g. frozen-meats')
                            ->required(),
                    ])
                    ->columns(2)
                    ->columnSpanFull()
                    ->defaultItems(1)
                    ->addActionLabel('Add Value'),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('name')
                    ->label('Label Name')
                    ->searchable()
                    ->sortable()
                    ->weight(FontWeight::Bold),
                Tables\Columns\TextColumn::make('handle')
                    ->label('Handle')
                    ->badge()
                    ->color('info'),
                Tables\Columns\TextColumn::make('values_count')
                    ->label('Values')
                    ->counts('values')
                    ->badge()
                    ->color('success'),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime()
                    ->sortable(),
            ])
            ->filters([])
            ->actions([
                EditAction::make(),
                DeleteAction::make(),
            ])
            ->bulkActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index'  => Pages\ListProductLabels::route('/'),
            'create' => Pages\CreateProductLabel::route('/create'),
            'edit'   => Pages\EditProductLabel::route('/{record}/edit'),
        ];
    }
}

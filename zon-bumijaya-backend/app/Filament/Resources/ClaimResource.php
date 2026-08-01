<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ClaimResource\Pages;
use App\Models\Claim;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Enums\FontWeight;
use Filament\Tables;
use Filament\Tables\Table;

class ClaimResource extends Resource
{
    protected static ?string $model = Claim::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-shield-exclamation';

    protected static string|\UnitEnum|null $navigationGroup = 'Customer Support';

    protected static ?string $navigationLabel = 'Defrost Damage Claims';

    protected static ?int $navigationSort = 1;

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('claim_id')
                    ->label('Claim ID')
                    ->disabled()
                    ->required(),
                TextInput::make('order_id')
                    ->label('Order Reference')
                    ->disabled()
                    ->required(),
                TextInput::make('customer_name')
                    ->label('Customer Name')
                    ->disabled()
                    ->required(),
                TextInput::make('email')
                    ->label('Email Address')
                    ->email()
                    ->disabled()
                    ->required(),
                TextInput::make('item_sku')
                    ->label('Affected Item SKU')
                    ->disabled()
                    ->required(),
                Select::make('status')
                    ->label('Claim Status')
                    ->options([
                        'pending'       => 'Pending Review',
                        'investigating' => 'Under Investigation',
                        'approved'      => 'Approved (Refund / Replacement)',
                        'rejected'      => 'Rejected',
                    ])
                    ->required(),
                Textarea::make('condition_notes')
                    ->label('Customer Damage Report Notes')
                    ->disabled()
                    ->columnSpanFull(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('claim_id')
                    ->label('Claim ID')
                    ->searchable()
                    ->sortable()
                    ->weight(FontWeight::Bold),
                Tables\Columns\TextColumn::make('order_id')
                    ->label('Order Ref')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('customer_name')
                    ->label('Customer')
                    ->searchable(),
                Tables\Columns\TextColumn::make('email')
                    ->label('Email')
                    ->searchable(),
                Tables\Columns\TextColumn::make('item_sku')
                    ->label('Item SKU')
                    ->searchable(),
                Tables\Columns\TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'approved'      => 'success',
                        'investigating' => 'warning',
                        'rejected'      => 'danger',
                        default         => 'info',
                    })
                    ->sortable(),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Submitted At')
                    ->dateTime()
                    ->sortable(),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                Tables\Filters\SelectFilter::make('status')
                    ->options([
                        'pending'       => 'Pending Review',
                        'investigating' => 'Under Investigation',
                        'approved'      => 'Approved',
                        'rejected'      => 'Rejected',
                    ]),
            ])
            ->actions([
                EditAction::make(),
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
            'index'  => Pages\ListClaims::route('/'),
            'create' => Pages\CreateClaim::route('/create'),
            'edit'   => Pages\EditClaim::route('/{record}/edit'),
        ];
    }
}

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_label_values', function (Blueprint $table) {
            $table->id();
            $table->foreignId('label_id')->constrained('product_labels')->cascadeOnDelete();
            $table->string('value');        // e.g. "Frozen Meats", "Frozen -18°C", "JAKIM Halal"
            $table->string('handle');       // e.g. "frozen-meats", "frozen", "halal"
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_label_values');
    }
};

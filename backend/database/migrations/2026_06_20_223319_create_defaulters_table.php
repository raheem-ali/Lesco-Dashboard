<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
   public function up(): void
{
    Schema::create('defaulters', function (Blueprint $table) {
        $table->id();
        $table->foreignId('circle_id')->constrained()->onDelete('cascade');
        $table->string('reference_number');
        $table->string('consumer_name');
        $table->string('tariff');
        $table->decimal('outstanding_arrears', 15, 2);
        $table->integer('months_overdue');
        $table->string('disconnection_status');
        $table->date('last_reading_date');
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('defaulters');
    }
};

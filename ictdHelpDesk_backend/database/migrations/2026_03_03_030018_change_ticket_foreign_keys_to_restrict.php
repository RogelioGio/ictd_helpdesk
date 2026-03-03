<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ticket', function (Blueprint $table) {
            // Drop the current dangerous CASCADE keys
            $table->dropForeign(['activity_id']);
            $table->dropForeign(['activitySpecification_id']);

            // Re-add them with RESTRICT for production safety
            $table->foreign('activity_id')
                  ->references('id')->on('activity')
                  ->onDelete('restrict');

            $table->foreign('activitySpecification_id')
                  ->references('id')->on('activityspecification')
                  ->onDelete('restrict');
        });
    }

    public function down(): void
    {
        Schema::table('ticket', function (Blueprint $table) {
            $table->dropForeign(['activity_id']);
            $table->dropForeign(['activitySpecification_id']);

            // Revert back to CASCADE if needed
            $table->foreign('activity_id')
                  ->references('id')->on('activity')
                  ->onDelete('cascade');

            $table->foreign('activitySpecification_id')
                  ->references('id')->on('activityspecification')
                  ->onDelete('cascade');
        });
    }
};
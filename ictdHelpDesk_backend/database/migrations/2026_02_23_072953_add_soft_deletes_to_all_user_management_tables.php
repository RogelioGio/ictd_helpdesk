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
    // 1. Users Table
    Schema::table('users', function (Blueprint $table) {
        if (!Schema::hasColumn('users', 'deleted_at')) {
            $table->softDeletes();
        }
    });

    // 2. Departments Table
    Schema::table('office_department_division', function (Blueprint $table) {
        if (!Schema::hasColumn('office_department_division', 'deleted_at')) {
            $table->softDeletes();
        }
    });

    // 3. Roles Table
    Schema::table('accountroles', function (Blueprint $table) {
        if (!Schema::hasColumn('account_roles', 'deleted_at')) {
            $table->softDeletes();
        }
    });
}

public function down(): void
{
    Schema::table('users', function (Blueprint $table) { $table->dropSoftDeletes(); });
    Schema::table('office_department_division', function (Blueprint $table) { $table->dropSoftDeletes(); });
    Schema::table('account_roles', function (Blueprint $table) { $table->dropSoftDeletes(); });
}
};

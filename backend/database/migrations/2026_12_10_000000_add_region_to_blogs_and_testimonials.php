<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('blogs', function (Blueprint $table) {
            $table->string('region')->default('India')->index();
        });

        Schema::table('testimonials', function (Blueprint $table) {
            $table->string('region')->default('India')->index();
        });

        foreach ([
            'blogs' => ['title', 'slug', 'excerpt', 'content'],
            'testimonials' => ['trip', 'text'],
        ] as $table => $columns) {
            DB::table($table)->where(function ($query) use ($columns) {
                foreach ($columns as $column) {
                    foreach (['bali', 'dubai', 'international'] as $term) {
                        $query->orWhereRaw("LOWER({$column}) LIKE ?", ["%{$term}%"]);
                    }
                }
            })->update(['region' => 'International']);
        }
    }

    public function down(): void
    {
        Schema::table('blogs', function (Blueprint $table) {
            $table->dropColumn('region');
        });

        Schema::table('testimonials', function (Blueprint $table) {
            $table->dropColumn('region');
        });
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('packages', function (Blueprint $table) {
            $table->json('inclusions')->nullable()->after('highlights');
            $table->json('exclusions')->nullable()->after('inclusions');
            $table->json('duration_options')->nullable()->after('exclusions');
            $table->json('stay_options')->nullable()->after('duration_options');
            $table->json('transfers_info')->nullable()->after('stay_options');
            $table->json('know_before_you_go')->nullable()->after('transfers_info');
            $table->json('policies')->nullable()->after('know_before_you_go');
            $table->text('tourism_info')->nullable()->after('policies');
        });

        Schema::table('package_images', function (Blueprint $table) {
            $table->string('category')->default('destination')->after('caption');
        });

        Schema::table('itineraries', function (Blueprint $table) {
            $table->string('transfer_summary')->nullable()->after('description');
            $table->string('stay_name')->nullable()->after('transfer_summary');
            $table->string('stay_rating')->nullable()->after('stay_name');
            $table->string('stay_checkin')->nullable()->after('stay_rating');
            $table->string('stay_checkout')->nullable()->after('stay_checkin');
            $table->json('meals')->nullable()->after('stay_checkout');
            $table->json('activities')->nullable()->after('meals');
            $table->boolean('is_leisure')->default(false)->after('activities');
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->string('travelled_from')->nullable()->after('comment');
            $table->boolean('is_popular')->default(false)->after('is_published');
        });
    }

    public function down(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            $table->dropColumn(['travelled_from', 'is_popular']);
        });

        Schema::table('itineraries', function (Blueprint $table) {
            $table->dropColumn([
                'transfer_summary',
                'stay_name',
                'stay_rating',
                'stay_checkin',
                'stay_checkout',
                'meals',
                'activities',
                'is_leisure',
            ]);
        });

        Schema::table('package_images', function (Blueprint $table) {
            $table->dropColumn('category');
        });

        Schema::table('packages', function (Blueprint $table) {
            $table->dropColumn([
                'inclusions',
                'exclusions',
                'duration_options',
                'stay_options',
                'transfers_info',
                'know_before_you_go',
                'policies',
                'tourism_info',
            ]);
        });
    }
};

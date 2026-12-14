<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('disk')->default('public');
            $table->string('path');
            $table->string('url');
            $table->string('mime_type');
            $table->unsignedBigInteger('size');
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->string('alt_text')->nullable();
            $table->timestamps();
        });

        Schema::create('content_pages', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('kicker')->nullable();
            $table->text('description')->nullable();
            $table->longText('content')->nullable();
            $table->string('image')->nullable();
            $table->string('meta_title')->nullable();
            $table->text('meta_description')->nullable();
            $table->string('meta_keywords')->nullable();
            $table->string('canonical_url')->nullable();
            $table->string('og_image')->nullable();
            $table->boolean('is_indexable')->default(true);
            $table->string('status')->default('draft');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('content_sections', function (Blueprint $table) {
            $table->id();
            $table->string('location');
            $table->string('key')->unique();
            $table->string('type')->default('content');
            $table->string('title')->nullable();
            $table->text('subtitle')->nullable();
            $table->longText('content')->nullable();
            $table->string('image')->nullable();
            $table->string('link')->nullable();
            $table->string('link_label')->nullable();
            $table->json('data')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->index(['location', 'is_active', 'sort_order']);
        });

        Schema::table('packages', function (Blueprint $table) {
            $table->text('short_description')->nullable();
            $table->string('meta_title')->nullable();
            $table->text('meta_description')->nullable();
            $table->string('meta_keywords')->nullable();
            $table->string('canonical_url')->nullable();
            $table->string('og_image')->nullable();
            $table->boolean('is_indexable')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
        });

        Schema::table('destinations', function (Blueprint $table) {
            $table->string('meta_title')->nullable();
            $table->string('meta_keywords')->nullable();
            $table->string('canonical_url')->nullable();
            $table->string('og_image')->nullable();
            $table->boolean('is_indexable')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
        });

        Schema::table('activities', function (Blueprint $table) {
            $table->string('category')->nullable();
            $table->json('highlights')->nullable();
            $table->string('meta_title')->nullable();
            $table->text('meta_description')->nullable();
            $table->string('meta_keywords')->nullable();
            $table->string('canonical_url')->nullable();
            $table->string('og_image')->nullable();
            $table->boolean('is_indexable')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
        });

        Schema::table('blogs', function (Blueprint $table) {
            $table->string('category')->nullable();
            $table->string('author')->nullable();
            $table->string('meta_title')->nullable();
            $table->text('meta_description')->nullable();
            $table->string('meta_keywords')->nullable();
            $table->string('canonical_url')->nullable();
            $table->string('og_image')->nullable();
            $table->boolean('is_indexable')->default(true);
        });

        Schema::table('banners', function (Blueprint $table) {
            $table->string('mobile_image')->nullable();
            $table->text('subtitle')->nullable();
            $table->string('cta_text')->nullable();
            $table->string('cta_link')->nullable();
        });

        Schema::table('testimonials', function (Blueprint $table) {
            $table->decimal('rating', 2, 1)->default(5);
            $table->string('image')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
        });

        $now = now();
        DB::table('content_pages')->insert([
            ['slug' => 'about-us', 'title' => 'Curated India Holidays & Local Experiences', 'kicker' => 'ABOUT TODAYCABS', 'description' => 'TodayCabs is dedicated exclusively to domestic travel across India.', 'content' => 'From Himalayan road expeditions to Kerala houseboats, beach escapes and heritage circuits, every journey is crafted with verified stays and reliable local support.', 'status' => 'published', 'sort_order' => 1, 'created_at' => $now, 'updated_at' => $now],
            ['slug' => 'contact-us', 'title' => 'Contact TodayCabs India Desk', 'kicker' => 'GET IN TOUCH', 'description' => 'Available daily 9:00 AM–9:00 PM IST for custom itineraries and trip support.', 'content' => 'Talk to our India travel specialists', 'status' => 'published', 'sort_order' => 2, 'created_at' => $now, 'updated_at' => $now],
            ['slug' => 'privacy-policy', 'title' => 'Privacy Policy', 'kicker' => 'PRIVACY & DATA', 'description' => 'We collect only the details needed to confirm your trip.', 'content' => 'Your details are never sold to third parties.', 'status' => 'published', 'sort_order' => 3, 'created_at' => $now, 'updated_at' => $now],
            ['slug' => 'terms-and-conditions', 'title' => 'Terms & Conditions', 'kicker' => 'TERMS OF SERVICE', 'description' => 'All packages are domestic Indian itineraries priced in INR.', 'content' => 'Final hotel check-in and mountain routes follow supplier and local advisory policies.', 'status' => 'published', 'sort_order' => 4, 'created_at' => $now, 'updated_at' => $now],
            ['slug' => 'cancellation-policy', 'title' => 'Cancellation & Rescheduling Policy', 'kicker' => 'BOOKING POLICIES', 'description' => 'Review cancellation and rescheduling terms before booking.', 'content' => 'Cancellations 30+ days before departure receive up to 90% refund. Later cancellations follow supplier hotel and cab policies.', 'status' => 'published', 'sort_order' => 5, 'created_at' => $now, 'updated_at' => $now],
            ['slug' => 'mice', 'title' => 'MICE & Corporate Retreats Across India', 'kicker' => 'CORPORATE & GROUP OFFSITES', 'description' => 'End-to-end conferences, team-building adventures and group retreats across India.', 'content' => 'Workation & Offsites|High-speed resort retreats for 20 to 300+ guests.' . "\n" . 'Incentive Trips|Curated luxury stays and adventure activities.' . "\n" . 'Dedicated Fleet|Tempo Travellers, Innova Crystas and luxury coaches.', 'status' => 'published', 'sort_order' => 6, 'created_at' => $now, 'updated_at' => $now],
        ]);
    }

    public function down(): void
    {
        Schema::table('testimonials', fn (Blueprint $table) => $table->dropColumn(['rating', 'image', 'is_featured', 'sort_order']));
        Schema::table('banners', fn (Blueprint $table) => $table->dropColumn(['mobile_image', 'subtitle', 'cta_text', 'cta_link']));
        Schema::table('blogs', fn (Blueprint $table) => $table->dropColumn(['category', 'author', 'meta_title', 'meta_description', 'meta_keywords', 'canonical_url', 'og_image', 'is_indexable']));
        Schema::table('activities', fn (Blueprint $table) => $table->dropColumn(['category', 'highlights', 'meta_title', 'meta_description', 'meta_keywords', 'canonical_url', 'og_image', 'is_indexable', 'sort_order']));
        Schema::table('destinations', fn (Blueprint $table) => $table->dropColumn(['meta_title', 'meta_keywords', 'canonical_url', 'og_image', 'is_indexable', 'sort_order']));
        Schema::table('packages', fn (Blueprint $table) => $table->dropColumn(['short_description', 'meta_title', 'meta_description', 'meta_keywords', 'canonical_url', 'og_image', 'is_indexable', 'sort_order']));
        Schema::dropIfExists('content_sections');
        Schema::dropIfExists('content_pages');
        Schema::dropIfExists('media');
    }
};

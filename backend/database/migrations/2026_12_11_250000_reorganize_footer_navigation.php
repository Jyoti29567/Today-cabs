<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();
        $updateLink = static function (string $key, string $location, string $title, string $link, int $sortOrder) use ($now): void {
            DB::table('content_sections')->updateOrInsert(['key' => $key], [
                'location' => $location,
                'type' => 'footer_link',
                'title' => $title,
                'link' => $link,
                'sort_order' => $sortOrder,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        };

        $updateLink('footer-about', 'footer_company', 'About Us', '/about-us', 1);
        $updateLink('footer-contact', 'footer_company', 'Contact Us', '/contact-us', 2);
        $updateLink('footer-guides', 'footer_company', 'Travel Guide', '/travel-guides', 3);
        $updateLink('footer-blog', 'footer_company', 'Blog', '/blog', 4);
        DB::table('content_sections')->where('key', 'footer-mice')->update([
            'is_active' => false,
            'updated_at' => $now,
        ]);

        DB::table('content_sections')->where('location', 'footer_destinations')->update([
            'location' => 'footer_experiences',
            'sort_order' => 99,
            'updated_at' => $now,
        ]);
        $updateLink('footer-destination-all', 'footer_experiences', 'All India Destinations', '/destinations/india', 1);
        $updateLink('footer-experience-packages', 'footer_experiences', 'India Tour Packages', '/india-tour-packages', 2);
        DB::table('content_sections')->where('key', 'footer-experience-activities')->update([
            'is_active' => false,
            'updated_at' => $now,
        ]);
        $updateLink('footer-experience-honeymoon', 'footer_experiences', 'Honeymoon Packages', '/honeymoon-packages', 3);
        $updateLink('footer-experience-weekends', 'footer_experiences', 'Weekend Getaways', '/weekend-getaways', 4);
        $updateLink('footer-experience-deals', 'footer_experiences', 'Festive Deals', '/deals', 5);

        $updateLink('footer-service-bookings', 'footer_services', 'My Bookings', '/my-bookings', 1);
        $updateLink('footer-service-faq', 'footer_services', 'FAQ', '/#faqs', 2);
        DB::table('content_sections')->where('key', 'footer-legal-terms')->update([
            'location' => 'footer_services',
            'sort_order' => 3,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-support-cancellation')->update([
            'location' => 'footer_services',
            'sort_order' => 4,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-legal-privacy')->update([
            'location' => 'footer_services',
            'sort_order' => 5,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->whereIn('key', [
            'footer-support-privacy',
            'footer-support-terms',
        ])->update([
            'is_active' => false,
            'updated_at' => $now,
        ]);
    }

    public function down(): void
    {
        $now = now();

        DB::table('content_sections')->where('key', 'footer-blog')->update([
            'is_active' => false,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-guides')->update([
            'title' => 'Travel Guides',
            'link' => '/blog',
            'sort_order' => 3,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-mice')->update([
            'is_active' => true,
            'updated_at' => $now,
        ]);

        DB::table('content_sections')->where('key', 'footer-destination-all')->update([
            'location' => 'footer_destinations',
            'sort_order' => 1,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-experience-packages')->update([
            'sort_order' => 1,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-experience-activities')->update([
            'is_active' => true,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-experience-honeymoon')->update([
            'sort_order' => 3,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-experience-weekends')->update([
            'sort_order' => 4,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-experience-deals')->update([
            'sort_order' => 5,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('location', 'footer_experiences')->where('sort_order', 99)->where('key', 'like', 'footer-destination-%')->update([
            'location' => 'footer_destinations',
            'sort_order' => 2,
            'updated_at' => $now,
        ]);

        DB::table('content_sections')->whereIn('key', [
            'footer-service-bookings',
            'footer-service-faq',
        ])->update([
            'is_active' => false,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-legal-terms')->update([
            'location' => 'footer_legal',
            'sort_order' => 1,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-support-cancellation')->update([
            'location' => 'footer_support',
            'sort_order' => 1,
            'updated_at' => $now,
        ]);
        DB::table('content_sections')->where('key', 'footer-legal-privacy')->update([
            'location' => 'footer_legal',
            'sort_order' => 2,
            'updated_at' => $now,
        ]);
    }
};

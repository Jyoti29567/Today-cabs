<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();
        $sections = [
            ['footer_destinations', 'footer-destination-all', 'All India Destinations', '/destinations/india', 1],
            ['footer_destinations', 'footer-destination-kashmir', 'Kashmir', '/destination/kashmir', 2],
            ['footer_destinations', 'footer-destination-ladakh', 'Ladakh', '/destination/ladakh', 3],
            ['footer_destinations', 'footer-destination-kerala', 'Kerala', '/destination/kerala', 4],
            ['footer_destinations', 'footer-destination-rajasthan', 'Rajasthan', '/destination/rajasthan', 5],
            ['footer_experiences', 'footer-experience-packages', 'India Tour Packages', '/india-tour-packages', 1],
            ['footer_experiences', 'footer-experience-activities', 'Activities & Things to Do', '/adventure-tours', 2],
            ['footer_experiences', 'footer-experience-honeymoon', 'Honeymoon Packages', '/honeymoon-packages', 3],
            ['footer_experiences', 'footer-experience-weekends', 'Weekend Getaways', '/weekend-getaways', 4],
            ['footer_experiences', 'footer-experience-deals', 'Festive Deals', '/deals', 5],
            ['footer_support', 'footer-support-cancellation', 'Cancellation Policy', '/cancellation-policy', 1],
            ['footer_support', 'footer-support-privacy', 'Privacy Policy', '/privacy-policy', 2],
            ['footer_support', 'footer-support-terms', 'Terms & Conditions', '/terms-and-conditions', 3],
        ];

        foreach ($sections as [$location, $key, $title, $link, $sortOrder]) {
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
        }
    }

    public function down(): void
    {
        DB::table('content_sections')->whereIn('key', [
            'footer-destination-all',
            'footer-destination-kashmir',
            'footer-destination-ladakh',
            'footer-destination-kerala',
            'footer-destination-rajasthan',
            'footer-experience-packages',
            'footer-experience-activities',
            'footer-experience-honeymoon',
            'footer-experience-weekends',
            'footer-experience-deals',
            'footer-support-cancellation',
            'footer-support-privacy',
            'footer-support-terms',
        ])->delete();
    }
};

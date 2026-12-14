<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();
        $sections = [
            ['header', 'nav-activities', 'nav_item', 'Activities', '/activities', 1],
            ['header', 'nav-group-tours', 'nav_item', 'Group Tours', '/group-tours', 2],
            ['header', 'nav-mice', 'nav_item', 'MICE', '/mice', 3],
            ['header', 'nav-guides', 'nav_item', 'Guides', '/blog', 4],
            ['header_dropdown', 'dest-kashmir', 'dropdown_item', 'Kashmir', '/destination/kashmir', 1],
            ['header_dropdown', 'dest-ladakh', 'dropdown_item', 'Ladakh', '/destination/ladakh', 2],
            ['header_dropdown', 'dest-himachal', 'dropdown_item', 'Himachal Pradesh', '/destination/himachal-pradesh', 3],
            ['header_dropdown', 'dest-uttarakhand', 'dropdown_item', 'Uttarakhand', '/destination/uttarakhand', 4],
            ['header_dropdown', 'dest-rajasthan', 'dropdown_item', 'Rajasthan', '/destination/rajasthan', 5],
            ['header_dropdown', 'dest-kerala', 'dropdown_item', 'Kerala', '/destination/kerala', 6],
            ['header_dropdown', 'dest-goa', 'dropdown_item', 'Goa', '/destination/goa', 7],
            ['header_dropdown', 'dest-andaman', 'dropdown_item', 'Andaman', '/destination/andaman', 8],
            ['footer_company', 'footer-about', 'footer_link', 'About Us', '/about-us', 1],
            ['footer_company', 'footer-contact', 'footer_link', 'Contact Us', '/contact-us', 2],
            ['footer_company', 'footer-guides', 'footer_link', 'Travel Guides', '/blog', 3],
            ['footer_company', 'footer-mice', 'footer_link', 'Corporate & MICE', '/mice', 4],
        ];
        foreach ($sections as [$location, $key, $type, $title, $link, $sortOrder]) {
            DB::table('content_sections')->updateOrInsert(['key' => $key], [
                'location' => $location,
                'type' => $type,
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
            'nav-activities', 'nav-group-tours', 'nav-mice', 'nav-guides',
            'dest-kashmir', 'dest-ladakh', 'dest-himachal', 'dest-uttarakhand',
            'dest-rajasthan', 'dest-kerala', 'dest-goa', 'dest-andaman',
            'footer-about', 'footer-contact', 'footer-guides', 'footer-mice',
        ])->delete();
    }
};

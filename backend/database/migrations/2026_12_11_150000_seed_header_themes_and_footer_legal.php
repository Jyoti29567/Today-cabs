<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();
        $sections = [
            ['header_themes', 'theme-honeymoon', 'dropdown_item', 'Honeymoon Specials', '/honeymoon-packages', 1],
            ['header_themes', 'theme-weekend', 'dropdown_item', 'Weekend Getaways', '/weekend-getaways', 2],
            ['header_themes', 'theme-family', 'dropdown_item', 'Family Holidays', '/family-holidays', 3],
            ['header_themes', 'theme-group', 'dropdown_item', 'Group Tours', '/group-tours', 4],
            ['header_themes', 'theme-deals', 'dropdown_item', 'Festive Deals', '/deals', 5],
            ['footer_legal', 'footer-legal-terms', 'footer_link', 'Terms & Conditions', '/terms-and-conditions', 1],
            ['footer_legal', 'footer-legal-privacy', 'footer_link', 'Privacy Policy', '/privacy-policy', 2],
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
            'theme-honeymoon',
            'theme-weekend',
            'theme-family',
            'theme-group',
            'theme-deals',
            'footer-legal-terms',
            'footer-legal-privacy',
        ])->delete();
    }
};

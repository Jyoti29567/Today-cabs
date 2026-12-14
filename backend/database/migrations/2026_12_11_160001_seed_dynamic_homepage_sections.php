<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();
        $sections = [
            [
                'location' => 'homepage',
                'key' => 'home-destination-kashmir-ladakh',
                'type' => 'destination_group',
                'title' => 'Kashmir & Ladakh Tours',
                'link' => '/destination/kashmir',
                'link_label' => 'View all',
                'data' => ['destination_slugs' => ['kashmir', 'ladakh']],
                'sort_order' => 10,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-destination-rajasthan-heritage',
                'type' => 'destination_group',
                'title' => 'Rajasthan & Heritage Escapes',
                'link' => '/destination/rajasthan',
                'link_label' => 'View all',
                'data' => ['destination_slugs' => ['rajasthan', 'varanasi']],
                'sort_order' => 20,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-destination-coastal-holidays',
                'type' => 'destination_group',
                'title' => 'Kerala, Goa & Island Holidays',
                'link' => '/destination/kerala',
                'link_label' => 'View all',
                'data' => ['destination_slugs' => ['kerala', 'goa', 'andaman']],
                'sort_order' => 30,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-destination-himalayan-retreats',
                'type' => 'destination_group',
                'title' => 'Himalayan Retreats & Weekends',
                'link' => '/destination/himachal-pradesh',
                'link_label' => 'View all',
                'data' => ['destination_slugs' => ['himachal-pradesh', 'uttarakhand', 'sikkim', 'meghalaya', 'jim-corbett']],
                'sort_order' => 40,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-support-bubble-traveller-1',
                'type' => 'support_bubble',
                'title' => 'Traveller',
                'content' => 'Hello, I’m travelling to Jaipur next month. Could you help me confirm my pickup details?',
                'data' => ['role' => 'user'],
                'sort_order' => 1,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-support-bubble-team-1',
                'type' => 'support_bubble',
                'title' => 'TodayCabs',
                'content' => 'Welcome to TodayCabs. Share your travel date and booking details, and we’ll help you review your pickup information.',
                'data' => ['role' => 'team'],
                'sort_order' => 2,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-support-bubble-traveller-2',
                'type' => 'support_bubble',
                'title' => 'Traveller',
                'content' => 'Thanks. I also have a question about my Rajasthan itinerary and route.',
                'data' => ['role' => 'user'],
                'sort_order' => 3,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-support-bubble-team-2',
                'type' => 'support_bubble',
                'title' => 'Travel support',
                'content' => 'Of course. Send us an enquiry or request a callback for guidance with your package details.',
                'data' => ['role' => 'team'],
                'sort_order' => 4,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-support-benefit-assistance',
                'type' => 'support_benefit',
                'title' => 'Personalised travel assistance',
                'subtitle' => 'Get guidance on your package, itinerary and essential trip details.',
                'data' => ['icon' => 'map'],
                'sort_order' => 1,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-support-benefit-pickup',
                'type' => 'support_benefit',
                'title' => 'Pickup and route coordination',
                'subtitle' => 'Confirm pickup points, local travel plans and route information.',
                'data' => ['icon' => 'mapPin'],
                'sort_order' => 2,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-support-benefit-itinerary',
                'type' => 'support_benefit',
                'title' => 'Help with itinerary updates',
                'subtitle' => 'Ask us about your dates, inclusions or changes to your travel plan.',
                'data' => ['icon' => 'calendar'],
                'sort_order' => 3,
            ],
            [
                'location' => 'homepage',
                'key' => 'home-support-benefit-team',
                'type' => 'support_benefit',
                'title' => 'Speak with the TodayCabs team',
                'subtitle' => 'Send a package enquiry or request a callback for booking assistance.',
                'data' => ['icon' => 'phone'],
                'sort_order' => 4,
            ],
        ];

        foreach ($sections as $section) {
            DB::table('content_sections')->insertOrIgnore([
                ...$section,
                'data' => isset($section['data']) ? json_encode($section['data']) : null,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
    }
};

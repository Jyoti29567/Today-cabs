<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const DEFAULT_TITLE = 'We are your Team Outing Experts';
    private const DEFAULT_KICKER = 'INDIA MICE & TEAM OUTINGS';
    private const DEFAULT_DESCRIPTION = 'Plan team outings, dealer incentives and corporate retreats across India, with stays, travel and experiences shaped around your group.';
    private const PREVIOUS_TITLE = 'Corporate offsites & MICE experiences across India';
    private const PREVIOUS_KICKER = 'MEETINGS · INCENTIVES · CONFERENCES · EVENTS';
    private const PREVIOUS_DESCRIPTION = 'Plan India-based corporate offsites, dealer incentive trips, team outings and conferences—with stays, local transfers and experiences coordinated around your agenda.';

    public function up(): void
    {
        $page = DB::table('content_pages')->where('slug', 'mice')->first();

        if (!$page) {
            return;
        }

        $templateData = json_decode($page->template_data ?? '{}', true);
        $templateData = is_array($templateData) ? $templateData : [];
        $programDefaults = [
            'program_1_title' => 'Company offsites & retreats',
            'program_1_text' => 'Bring teams together with stays, meeting spaces, local experiences and group transfers.',
            'program_2_title' => 'Team outings & employee engagement',
            'program_2_text' => 'Balance work and downtime with team activities and experiences shaped around your people.',
            'program_3_title' => 'Dealer & partner incentives',
            'program_3_text' => 'Recognise your partners with a well-planned group journey and memorable local experiences.',
            'program_4_title' => 'Meetings & conferences',
            'program_4_text' => 'Coordinate delegate stays, schedules, transfers and on-ground travel around your event.',
        ];

        foreach ($programDefaults as $key => $value) {
            if (!array_key_exists($key, $templateData)) {
                $templateData[$key] = $value;
            }
        }

        $updates = [
            'template_data' => json_encode($templateData, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            'updated_at' => now(),
        ];

        if (
            $page->title === self::PREVIOUS_TITLE
            && $page->kicker === self::PREVIOUS_KICKER
            && $page->description === self::PREVIOUS_DESCRIPTION
        ) {
            $updates['title'] = self::DEFAULT_TITLE;
            $updates['kicker'] = self::DEFAULT_KICKER;
            $updates['description'] = self::DEFAULT_DESCRIPTION;
        }

        $previousContent = implode("\n", [
            'Company offsites & retreats|Bring teams together with thoughtfully planned stays, meeting spaces, local experiences and comfortable group transfers across India.',
            'Team outings & employee engagement|Balance work and downtime with team activities, destination experiences and itineraries shaped around your people.',
            'Dealer & partner incentive travel|Recognise partners with well-coordinated group journeys, cultural experiences and clear on-ground travel plans.',
            'Meetings, conferences & leadership retreats|Coordinate venue stays, meeting schedules, delegate transfers and team support with one joined-up plan.',
        ]);

        if ($page->content === $previousContent) {
            $updates['content'] = json_encode($this->defaultOffers(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }

        DB::table('content_pages')->where('id', $page->id)->update($updates);
    }

    public function down(): void
    {
        $page = DB::table('content_pages')->where('slug', 'mice')->first();

        if (!$page) {
            return;
        }

        $templateData = json_decode($page->template_data ?? '{}', true);
        $templateData = is_array($templateData) ? $templateData : [];
        $programDefaults = [
            'program_1_title' => 'Company offsites & retreats',
            'program_1_text' => 'Bring teams together with stays, meeting spaces, local experiences and group transfers.',
            'program_2_title' => 'Team outings & employee engagement',
            'program_2_text' => 'Balance work and downtime with team activities and experiences shaped around your people.',
            'program_3_title' => 'Dealer & partner incentives',
            'program_3_text' => 'Recognise your partners with a well-planned group journey and memorable local experiences.',
            'program_4_title' => 'Meetings & conferences',
            'program_4_text' => 'Coordinate delegate stays, schedules, transfers and on-ground travel around your event.',
        ];

        foreach ($programDefaults as $key => $value) {
            if (($templateData[$key] ?? null) === $value) {
                unset($templateData[$key]);
            }
        }

        $updates = [
            'template_data' => json_encode($templateData, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            'updated_at' => now(),
        ];

        $defaultOffers = json_encode($this->defaultOffers(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($page->content === $defaultOffers) {
            $updates['content'] = implode("\n", [
                'Company offsites & retreats|Bring teams together with thoughtfully planned stays, meeting spaces, local experiences and comfortable group transfers across India.',
                'Team outings & employee engagement|Balance work and downtime with team activities, destination experiences and itineraries shaped around your people.',
                'Dealer & partner incentive travel|Recognise partners with well-coordinated group journeys, cultural experiences and clear on-ground travel plans.',
                'Meetings, conferences & leadership retreats|Coordinate venue stays, meeting schedules, delegate transfers and team support with one joined-up plan.',
            ]);
        }

        if (
            $page->title === self::DEFAULT_TITLE
            && $page->kicker === self::DEFAULT_KICKER
            && $page->description === self::DEFAULT_DESCRIPTION
        ) {
            $updates['title'] = self::PREVIOUS_TITLE;
            $updates['kicker'] = self::PREVIOUS_KICKER;
            $updates['description'] = self::PREVIOUS_DESCRIPTION;
        }

        DB::table('content_pages')->where('id', $page->id)->update($updates);
    }

    private function defaultOffers(): array
    {
        return [
            [
                'destination' => 'Goa',
                'title' => 'Goa MICE & Team Outing',
                'duration' => '4 days / 3 nights',
                'group_size' => '20+ guests',
                'price_label' => 'Custom group quote',
                'badge' => 'Beachside team escape',
                'description' => 'Bring your team together with a coastal stay, shared experiences and time to unwind.',
                'image' => 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'destination' => 'Rajasthan',
                'title' => 'Rajasthan Corporate Retreat',
                'duration' => '4 days / 3 nights',
                'group_size' => '20+ guests',
                'price_label' => 'Custom group quote',
                'badge' => 'Culture & heritage',
                'description' => 'Add heritage stays, regional food and colourful local experiences to your team itinerary.',
                'image' => 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'destination' => 'Kerala',
                'title' => 'Kerala MICE Getaway',
                'duration' => '5 days / 4 nights',
                'group_size' => '20+ guests',
                'price_label' => 'Custom group quote',
                'badge' => 'Backwaters & nature',
                'description' => 'Give your group a change of pace with backwater scenery and relaxed team experiences.',
                'image' => 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'destination' => 'Himachal Pradesh',
                'title' => 'Himachal Team Retreat',
                'duration' => '4 days / 3 nights',
                'group_size' => '20+ guests',
                'price_label' => 'Custom group quote',
                'badge' => 'Mountain reset',
                'description' => 'Take your team to the hills for a refreshing retreat, mountain views and shared activities.',
                'image' => 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'destination' => 'Kashmir',
                'title' => 'Kashmir Incentive Escape',
                'duration' => '5 days / 4 nights',
                'group_size' => '20+ guests',
                'price_label' => 'Custom group quote',
                'badge' => 'A memorable reward',
                'description' => 'Celebrate a team milestone amid Kashmir’s valleys, lakes and local hospitality.',
                'image' => 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1000&q=85',
            ],
            [
                'destination' => 'Ladakh',
                'title' => 'Ladakh Leadership Offsite',
                'duration' => '6 days / 5 nights',
                'group_size' => '20+ guests',
                'price_label' => 'Custom group quote',
                'badge' => 'Unforgettable landscapes',
                'description' => 'Create space to reconnect with a high-altitude team journey shaped around local conditions.',
                'image' => 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85',
            ],
        ];
    }
};

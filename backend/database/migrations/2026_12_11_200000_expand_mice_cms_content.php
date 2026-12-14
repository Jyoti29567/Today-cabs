<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $previousContent = implode("\n", [
            'Workation & Offsites|High-speed resort retreats for 20 to 300+ guests.',
            'Incentive Trips|Curated luxury stays and adventure activities.',
            'Dedicated Fleet|Tempo Travellers, Innova Crystas and luxury coaches.',
        ]);
        $content = implode("\n", [
            'Company offsites & retreats|Bring teams together with thoughtfully planned stays, meeting spaces, local experiences and comfortable group transfers across India.',
            'Team outings & employee engagement|Balance work and downtime with team activities, destination experiences and itineraries shaped around your people.',
            'Dealer & partner incentive travel|Recognise partners with well-coordinated group journeys, cultural experiences and clear on-ground travel plans.',
            'Meetings, conferences & leadership retreats|Coordinate venue stays, meeting schedules, delegate transfers and team support with one joined-up plan.',
        ]);

        DB::table('content_pages')
            ->where('slug', 'mice')
            ->where('content', $previousContent)
            ->update(['content' => $content, 'updated_at' => now()]);
    }

    public function down(): void
    {
        $content = implode("\n", [
            'Company offsites & retreats|Bring teams together with thoughtfully planned stays, meeting spaces, local experiences and comfortable group transfers across India.',
            'Team outings & employee engagement|Balance work and downtime with team activities, destination experiences and itineraries shaped around your people.',
            'Dealer & partner incentive travel|Recognise partners with well-coordinated group journeys, cultural experiences and clear on-ground travel plans.',
            'Meetings, conferences & leadership retreats|Coordinate venue stays, meeting schedules, delegate transfers and team support with one joined-up plan.',
        ]);
        $previousContent = implode("\n", [
            'Workation & Offsites|High-speed resort retreats for 20 to 300+ guests.',
            'Incentive Trips|Curated luxury stays and adventure activities.',
            'Dedicated Fleet|Tempo Travellers, Innova Crystas and luxury coaches.',
        ]);

        DB::table('content_pages')
            ->where('slug', 'mice')
            ->where('content', $content)
            ->update(['content' => $previousContent, 'updated_at' => now()]);
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1800&q=85';

    public function up(): void
    {
        DB::table('content_pages')
            ->where('slug', 'mice')
            ->where('title', 'MICE & Corporate Retreats Across India')
            ->where('kicker', 'CORPORATE & GROUP OFFSITES')
            ->where('description', 'End-to-end conferences, team-building adventures and group retreats across India.')
            ->update([
                'title' => 'Corporate offsites & MICE experiences across India',
                'kicker' => 'MEETINGS · INCENTIVES · CONFERENCES · EVENTS',
                'description' => 'Plan India-based corporate offsites, dealer incentive trips, team outings and conferences—with stays, local transfers and experiences coordinated around your agenda.',
                'updated_at' => now(),
            ]);

        DB::table('content_pages')
            ->where('slug', 'mice')
            ->whereNull('image')
            ->update(['image' => self::DEFAULT_IMAGE, 'updated_at' => now()]);
    }

    public function down(): void
    {
        DB::table('content_pages')
            ->where('slug', 'mice')
            ->where('title', 'Corporate offsites & MICE experiences across India')
            ->where('kicker', 'MEETINGS · INCENTIVES · CONFERENCES · EVENTS')
            ->where('description', 'Plan India-based corporate offsites, dealer incentive trips, team outings and conferences—with stays, local transfers and experiences coordinated around your agenda.')
            ->update([
                'title' => 'MICE & Corporate Retreats Across India',
                'kicker' => 'CORPORATE & GROUP OFFSITES',
                'description' => 'End-to-end conferences, team-building adventures and group retreats across India.',
                'updated_at' => now(),
            ]);

        DB::table('content_pages')
            ->where('slug', 'mice')
            ->where('image', self::DEFAULT_IMAGE)
            ->update(['image' => null, 'updated_at' => now()]);
    }
};

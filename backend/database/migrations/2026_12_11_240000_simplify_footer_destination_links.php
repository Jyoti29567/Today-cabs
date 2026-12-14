<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const DESTINATION_TITLES = ['Kashmir', 'Ladakh', 'Kerala', 'Rajasthan'];

    public function up(): void
    {
        DB::table('content_sections')
            ->where('location', 'footer_destinations')
            ->whereIn('title', self::DESTINATION_TITLES)
            ->where('is_active', true)
            ->update(['is_active' => false, 'updated_at' => now()]);
    }

    public function down(): void
    {
        DB::table('content_sections')
            ->where('location', 'footer_destinations')
            ->whereIn('title', self::DESTINATION_TITLES)
            ->where('is_active', false)
            ->update(['is_active' => true, 'updated_at' => now()]);
    }
};

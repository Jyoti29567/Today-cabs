<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const IMAGE_URLS = [
        'https://images.unsplash.com/photo-1595815771614-ade9d7bc4c63?auto=format&fit=crop&w=1000&q=85' => 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1533130061792-64b345e4a857?auto=format&fit=crop&w=1000&q=85' => 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85',
    ];

    public function up(): void
    {
        $this->replaceImages(self::IMAGE_URLS);
    }

    public function down(): void
    {
        $this->replaceImages(array_flip(self::IMAGE_URLS));
    }

    private function replaceImages(array $imageUrls): void
    {
        $page = DB::table('content_pages')->where('slug', 'mice')->first();

        if (!$page) {
            return;
        }

        $offers = json_decode($page->content, true);

        if (!is_array($offers)) {
            return;
        }

        $changed = false;
        foreach ($offers as &$offer) {
            if (is_array($offer) && isset($imageUrls[$offer['image'] ?? ''])) {
                $offer['image'] = $imageUrls[$offer['image']];
                $changed = true;
            }
        }
        unset($offer);

        if ($changed) {
            DB::table('content_pages')->where('id', $page->id)->update([
                'content' => json_encode($offers, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                'updated_at' => now(),
            ]);
        }
    }
};

<?php

namespace Tests\Feature;

use App\Models\Activity;
use App\Models\Blog;
use App\Models\Destination;
use App\Models\Testimonial;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IndiaOnlyPublicContentTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_blog_and_testimonial_apis_only_return_indian_content(): void
    {
        Blog::create([
            'title' => 'India Travel Guide',
            'slug' => 'india-travel-guide',
            'status' => 'published',
            'region' => 'India',
        ]);
        Blog::create([
            'title' => 'Bali Travel Guide',
            'slug' => 'bali-travel-guide',
            'status' => 'published',
            'region' => 'International',
        ]);
        Testimonial::create([
            'name' => 'India Traveller',
            'trip' => 'Kerala holiday',
            'text' => 'A wonderful trip.',
            'is_active' => true,
            'region' => 'India',
        ]);
        Testimonial::create([
            'name' => 'Overseas Traveller',
            'trip' => 'Bali holiday',
            'text' => 'A wonderful trip.',
            'is_active' => true,
            'region' => 'International',
        ]);
        $india = Destination::create([
            'name' => 'Kerala',
            'slug' => 'kerala',
            'region' => 'India',
            'is_active' => true,
        ]);
        $international = Destination::create([
            'name' => 'Bali',
            'slug' => 'bali',
            'region' => 'International',
            'is_active' => true,
        ]);
        Activity::create([
            'name' => 'Backwater cruise',
            'slug' => 'backwater-cruise',
            'destination_id' => $india->id,
            'is_active' => true,
        ]);
        Activity::create([
            'name' => 'Island excursion',
            'slug' => 'island-excursion',
            'destination_id' => $international->id,
            'is_active' => true,
        ]);

        $this->getJson('/api/blogs')
            ->assertOk()
            ->assertJsonFragment(['slug' => 'india-travel-guide'])
            ->assertJsonMissing(['slug' => 'bali-travel-guide']);
        $this->getJson('/api/blogs/bali-travel-guide')->assertNotFound();
        $this->getJson('/api/testimonials')
            ->assertOk()
            ->assertJsonFragment(['name' => 'India Traveller'])
            ->assertJsonMissing(['name' => 'Overseas Traveller']);
        $this->getJson('/api/activities')
            ->assertOk()
            ->assertJsonFragment(['slug' => 'backwater-cruise'])
            ->assertJsonMissing(['slug' => 'island-excursion']);
    }
}

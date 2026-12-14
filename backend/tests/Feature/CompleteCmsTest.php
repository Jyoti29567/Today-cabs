<?php

namespace Tests\Feature;

use App\Models\ContentPage;
use App\Models\ContentSection;
use App\Models\Destination;
use App\Models\Booking;
use App\Models\TravelPackage;
use App\Models\Enquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CompleteCmsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_manage_settings_pages_and_sections(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        Sanctum::actingAs($admin);

        $this->putJson('/api/admin/cms/settings', [
            'site_name' => 'TodayCabs Dynamic',
            'hero_title' => 'Dynamic India Adventures',
            'footer_email' => 'cms@todaycabs.com',
            'seo_indexable' => true,
            'home_himalayan_promo_enabled' => false,
            'home_support_chat_heading' => 'Travel desk',
            'pricing_tax_percent' => 7.5,
        ])->assertOk()
            ->assertJsonPath('data.site_name', 'TodayCabs Dynamic')
            ->assertJsonPath('data.home_himalayan_promo_enabled', '0')
            ->assertJsonPath('data.home_support_chat_heading', 'Travel desk')
            ->assertJsonPath('data.pricing_tax_percent', '7.5');

        $page = $this->postJson('/api/admin/cms/pages', [
            'title' => 'Managed Page',
            'slug' => 'managed-page',
            'description' => 'Managed description',
            'content' => 'Managed content',
            'status' => 'published',
            'is_indexable' => true,
            'sort_order' => 1,
        ])->assertCreated()->json('data');

        $this->getJson('/api/cms/pages/managed-page')
            ->assertOk()
            ->assertJsonPath('data.title', 'Managed Page');

        $section = $this->postJson('/api/admin/cms/sections', [
            'location' => 'homepage',
            'key' => 'managed-cta',
            'type' => 'cta',
            'title' => 'Managed CTA',
            'sort_order' => 1,
            'is_active' => true,
        ])->assertCreated()->json('data');

        $this->getJson('/api/cms')
            ->assertOk()
            ->assertJsonFragment(['key' => 'managed-cta'])
            ->assertJsonPath('settings.hero_title', 'Dynamic India Adventures');

        $this->putJson("/api/admin/cms/pages/{$page['id']}", [
            ...$page,
            'status' => 'draft',
        ])->assertOk();
        $this->getJson('/api/cms/pages/managed-page')->assertNotFound();

        $this->deleteJson("/api/admin/cms/sections/{$section['id']}")->assertOk();
    }

    public function test_admin_page_edits_for_the_five_public_information_pages_reach_the_public_api(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));

        $pages = [
            'about-us' => 'Our story|',
            'contact-us' => 'hero_note_title|',
            'cancellation-policy' => 'Cancellation window|',
            'privacy-policy' => 'Details you may share|',
            'terms-and-conditions' => 'Using TodayCabs|',
        ];

        foreach ($pages as $slug => $contentMarker) {
            $page = ContentPage::where('slug', $slug)->firstOrFail();
            $attributes = $page->getAttributes();
            $currentContent = (string) $attributes['content'];
            $this->assertStringContainsString($contentMarker, $currentContent);
            $updatedContent = $currentContent."\nAdmin update|Public content sync check.";
            $templateData = ['admin_test_copy' => 'Admin-managed page copy.'];

            $this->putJson("/api/admin/cms/pages/{$page->getKey()}", [
                'title' => $attributes['title'],
                'slug' => $attributes['slug'],
                'kicker' => $attributes['kicker'],
                'description' => $attributes['description'],
                'content' => $updatedContent,
                'template_data' => $templateData,
                'status' => $attributes['status'],
                'sort_order' => $attributes['sort_order'],
                'is_indexable' => $attributes['is_indexable'],
            ])->assertOk()
                ->assertJsonPath('data.content', $updatedContent)
                ->assertJsonPath('data.template_data.admin_test_copy', 'Admin-managed page copy.');

            $this->getJson("/api/cms/pages/{$slug}")
                ->assertOk()
                ->assertJsonPath('data.content', $updatedContent)
                ->assertJsonPath('data.template_data.admin_test_copy', 'Admin-managed page copy.');
        }
    }

    public function test_mice_page_copy_and_destination_offers_are_admin_managed_and_public(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $page = ContentPage::where('slug', 'mice')->firstOrFail();
        $offers = [[
            'destination' => 'Test India',
            'title' => 'Test team retreat',
            'duration' => '3 days / 2 nights',
            'group_size' => '20+ guests',
            'price_label' => 'Custom group quote',
            'badge' => 'Team escape',
            'description' => 'A sample admin-managed MICE destination offer.',
            'image' => 'https://example.com/test-india.jpg',
        ]];
        $content = json_encode($offers);

        $this->putJson("/api/admin/cms/pages/{$page->id}", [
            'title' => 'Corporate journeys across India',
            'slug' => 'mice',
            'kicker' => 'INDIA CORPORATE TRAVEL',
            'description' => 'MICE trips designed for Indian teams.',
            'content' => $content,
            'template_data' => [
                'hero_primary_label' => 'Plan a team offsite',
                'process_heading' => 'Plan with our India team',
            ],
            'status' => 'published',
            'sort_order' => $page->sort_order,
            'is_indexable' => true,
        ])->assertOk()
            ->assertJsonPath('data.template_data.hero_primary_label', 'Plan a team offsite');

        $this->getJson('/api/cms/pages/mice')
            ->assertOk()
            ->assertJsonPath('data.title', 'Corporate journeys across India')
            ->assertJsonPath('data.template_data.process_heading', 'Plan with our India team');

        $this->assertSame($offers, json_decode($this->getJson('/api/cms/pages/mice')->json('data.content'), true));
    }

    public function test_admin_can_configure_homepage_groups_and_promo_slides_with_package_ids(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $destination = Destination::create([
            'name' => 'Test India',
            'slug' => 'test-india',
            'region' => 'India',
            'is_active' => true,
        ]);
        $package = TravelPackage::create([
            'destination_id' => $destination->id,
            'title' => 'Test India Package',
            'slug' => 'test-india-package',
            'location' => 'Test India',
            'duration_days' => 3,
            'price' => 10000,
            'is_active' => true,
        ]);

        $group = $this->postJson('/api/admin/cms/sections', [
            'location' => 'homepage',
            'key' => 'featured-destination',
            'type' => 'destination_group',
            'title' => 'Featured destination',
            'link' => '/destination/test-india',
            'data' => ['destination_slugs' => ['test-india'], 'package_ids' => [$package->id]],
            'sort_order' => 10,
            'is_active' => true,
        ])->assertCreated()
            ->assertJsonPath('data.data.package_ids.0', $package->id)
            ->json('data');

        $this->postJson('/api/admin/cms/sections', [
            'location' => 'homepage',
            'key' => 'featured-promo',
            'type' => 'promo_slide',
            'title' => 'Featured India trip',
            'subtitle' => 'A managed homepage promotion',
            'image' => '/images/featured-india.jpg',
            'link' => '/packages/test-india-package',
            'sort_order' => 20,
            'is_active' => true,
        ])->assertCreated();

        $this->getJson('/api/cms')
            ->assertOk()
            ->assertJsonFragment(['key' => 'featured-destination'])
            ->assertJsonFragment(['key' => 'featured-promo']);

        $this->putJson("/api/admin/cms/sections/{$group['id']}", [
            'location' => 'homepage',
            'key' => 'featured-destination',
            'type' => 'destination_group',
            'title' => 'Updated destination',
            'data' => ['package_ids' => [999999]],
            'sort_order' => 10,
            'is_active' => true,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('data.package_ids.0');
    }

    public function test_admin_can_manage_category_image_description_and_display_order(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));

        $second = $this->postJson('/api/admin/categories', [
            'name' => 'Weekend Escapes',
            'icon' => '✦',
            'description' => 'Short domestic breaks.',
            'image' => '/images/weekend-escapes.jpg',
            'sort_order' => 20,
            'is_active' => true,
        ])->assertCreated()->json('data');
        $first = $this->postJson('/api/admin/categories', [
            'name' => 'Family Holidays',
            'description' => 'Trips planned for families.',
            'image' => '/images/family-holidays.jpg',
            'sort_order' => 10,
            'is_active' => true,
        ])->assertCreated()->json('data');

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'family-holidays')
            ->assertJsonPath('data.0.image', '/images/family-holidays.jpg')
            ->assertJsonPath('data.0.description', 'Trips planned for families.');

        $this->putJson("/api/admin/categories/{$second['id']}", [
            'description' => 'Updated weekend collection.',
            'sort_order' => 5,
        ])->assertOk();

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonPath('data.0.id', $second['id'])
            ->assertJsonPath('data.0.description', 'Updated weekend collection.');
    }

    public function test_customer_profile_updates_cannot_change_admin_access_and_include_booking_history(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $customer = User::factory()->create(['is_admin' => false, 'name' => 'Original Name']);
        $booking = Booking::create([
            'booking_reference' => 'TDC-CUSTOMER-0001',
            'user_id' => $customer->id,
            'customer_name' => $customer->name,
            'customer_email' => $customer->email,
            'customer_phone' => $customer->phone ?: '9999999999',
            'travel_date' => now()->addDays(30)->toDateString(),
            'adults' => 1,
            'children' => 0,
            'variant' => 'Standard',
            'subtotal' => 10000,
            'tax' => 500,
            'discount' => 0,
            'total' => 10500,
            'status' => 'confirmed',
            'payment_status' => 'pending_collection',
        ]);

        $response = $this->getJson("/api/admin/customers/{$customer->id}")
            ->assertOk()
            ->assertJsonPath('data.bookings.0.booking_reference', $booking->booking_reference);
        $this->assertArrayNotHasKey('password', $response->json('data'));

        $this->putJson("/api/admin/customers/{$customer->id}", [
            'name' => 'Updated Name',
            'is_admin' => true,
        ])->assertOk()
            ->assertJsonPath('data.name', 'Updated Name');

        $this->assertDatabaseHas('users', [
            'id' => $customer->id,
            'name' => 'Updated Name',
            'is_admin' => false,
        ]);
    }

    public function test_admin_can_export_filtered_bookings_as_formula_safe_csv(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $bookingData = [
            'customer_email' => 'traveller@example.test',
            'customer_phone' => '9999999999',
            'travel_date' => now()->addDays(30)->toDateString(),
            'adults' => 1,
            'children' => 0,
            'variant' => 'Standard',
            'subtotal' => 10000,
            'tax' => 500,
            'discount' => 0,
            'total' => 10500,
            'payment_status' => 'pending_collection',
        ];
        Booking::create($bookingData + [
            'booking_reference' => 'TDC-EXPORT-0001',
            'customer_name' => '=HYPERLINK("example.test")',
            'status' => 'confirmed',
        ]);
        Booking::create($bookingData + [
            'booking_reference' => 'TDC-EXPORT-0002',
            'customer_name' => '=HYPERLINK("excluded.test")',
            'status' => 'cancelled',
        ]);

        $response = $this->get('/api/admin/exports/bookings?q=HYPERLINK&status=confirmed')
            ->assertOk()
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');
        $csv = $response->streamedContent();

        $this->assertStringContainsString('Booking reference', $csv);
        $this->assertStringContainsString("'=HYPERLINK", $csv);
        $this->assertStringContainsString('TDC-EXPORT-0001', $csv);
        $this->assertStringNotContainsString('TDC-EXPORT-0002', $csv);
    }

    public function test_admin_profile_password_change_requires_the_current_password(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
            'password' => Hash::make('old-password'),
        ]);
        Sanctum::actingAs($admin);

        $this->putJson('/api/admin/profile', [
            'name' => 'Updated Admin',
            'phone' => '9999999999',
            'current_password' => 'incorrect-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('current_password');

        $this->putJson('/api/admin/profile', [
            'name' => 'Updated Admin',
            'phone' => '9999999999',
            'current_password' => 'old-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])->assertOk()
            ->assertJsonPath('user.name', 'Updated Admin');

        $this->assertTrue(Hash::check('new-password', $admin->fresh()->password));
    }

    public function test_trip_enquiries_save_the_preferred_travel_date_and_reject_past_dates(): void
    {
        $travelDate = now()->addDays(45)->toDateString();

        $this->postJson('/api/enquiries', [
            'name' => 'Future Traveller',
            'phone' => '9999999999',
            'email' => 'future@example.test',
            'travellers' => '2',
            'travel_date' => $travelDate,
            'destination' => 'Goa Beach Villas',
            'mode' => 'enquiry',
        ])->assertCreated();

        $this->assertDatabaseHas('enquiries', [
            'name' => 'Future Traveller',
            'travel_date' => $travelDate,
            'destination' => 'Goa Beach Villas',
        ]);

        $this->postJson('/api/enquiries', [
            'name' => 'Past Traveller',
            'phone' => '9999999999',
            'travel_date' => now()->subDay()->toDateString(),
            'mode' => 'enquiry',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('travel_date');

        $this->postJson('/api/enquiries', [
            'name' => 'Callback Traveller',
            'phone' => '9999999999',
            'mode' => 'callback',
        ])->assertCreated();

        $this->assertDatabaseCount('enquiries', 2);
        $this->assertNull(Enquiry::where('name', 'Callback Traveller')->value('travel_date'));
    }

    public function test_public_api_hides_disabled_sections_and_draft_pages(): void
    {
        ContentSection::create([
            'location' => 'homepage',
            'key' => 'hidden-section',
            'type' => 'cta',
            'title' => 'Hidden',
            'is_active' => false,
        ]);
        ContentPage::create([
            'title' => 'Draft',
            'slug' => 'draft',
            'status' => 'draft',
        ]);

        $this->getJson('/api/cms')
            ->assertOk()
            ->assertJsonMissing(['key' => 'hidden-section']);
        $this->getJson('/api/cms/pages/draft')->assertNotFound();
    }

    public function test_admin_can_upload_media(): void
    {
        Storage::fake('public');
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));

        $media = $this->post('/api/admin/media', [
            'file' => UploadedFile::fake()->image('homepage.jpg', 1200, 800),
            'alt_text' => 'Homepage',
        ])->assertCreated()->json('data');

        Storage::disk('public')->assertExists($media['path']);
        $this->deleteJson("/api/admin/media/{$media['id']}")->assertOk();
        Storage::disk('public')->assertMissing($media['path']);
    }
}

<?php

namespace Tests\Feature;

use App\Models\Destination;
use App\Models\TravelPackage;
use App\Models\User;
use App\Models\WebsiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PackageAdvancedManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_save_package_options_and_customer_api_returns_them(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $destination = $this->createIndiaDestination();

        $package = $this->postJson('/api/admin/packages', [
            'destination_id' => $destination->id,
            'title' => 'Coastal India Escape',
            'slug' => 'coastal-india-escape',
            'location' => 'Goa',
            'duration_days' => 5,
            'price' => 24000,
            'stay_options' => [
                [
                    'name' => 'Premium',
                    'description' => 'A premium coastal stay',
                    'multiplier' => 1.25,
                    'amenities' => ['Breakfast', 'Private cab'],
                    'image' => '/images/premium-stay.jpg',
                ],
            ],
            'transfers_info' => [
                'airport_transfer' => 'Private airport pickup',
                'shared_transfer' => 'Shared beach shuttle',
                'notes' => ['Confirm pickup one day before arrival.'],
            ],
            'know_before_you_go' => ['Carry a photo ID.'],
            'policies' => [
                'cancellation' => ['Cancellation terms apply.'],
                'child' => ['Child rates depend on age.'],
            ],
            'tourism_info' => 'Visit the local heritage district in the morning.',
        ])->assertCreated()->json('data');

        $this->getJson('/api/packages/coastal-india-escape')
            ->assertOk()
            ->assertJsonPath('data.stay_options.0.multiplier', 1.25)
            ->assertJsonPath('data.transfers_info.airport_transfer', 'Private airport pickup')
            ->assertJsonPath('data.know_before_you_go.0', 'Carry a photo ID.')
            ->assertJsonPath('data.policies.child.0', 'Child rates depend on age.')
            ->assertJsonPath('data.tourism_info', 'Visit the local heritage district in the morning.');

        $this->putJson("/api/admin/packages/{$package['id']}", [
            'tourism_info' => 'Updated local tourism guidance.',
        ])->assertOk();

        $this->assertDatabaseHas('packages', [
            'id' => $package['id'],
            'tourism_info' => 'Updated local tourism guidance.',
        ]);
    }

    public function test_admin_can_manage_departure_dates_and_mark_them_sold_out(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $package = $this->createPackage();

        $departureDate = now()->addDays(30)->toDateString();
        $departure = $this->postJson('/api/admin/departure_dates', [
            'package_id' => $package->id,
            'departure_date' => $departureDate,
            'total_seats' => 12,
            'available_seats' => 12,
            'is_active' => true,
        ])->assertCreated()->json('data');

        $this->getJson("/api/admin/departure_dates?package_id={$package->id}")
            ->assertOk()
            ->assertJsonPath('data.0.departure_date', $departureDate);

        $this->putJson("/api/admin/departure_dates/{$departure['id']}", [
            'available_seats' => 0,
        ])->assertOk()->assertJsonPath('data.available_seats', 0);

        $this->deleteJson("/api/admin/departure_dates/{$departure['id']}")
            ->assertOk();

        $this->assertDatabaseMissing('departure_dates', ['id' => $departure['id']]);
    }

    public function test_booking_rejects_dates_not_available_for_packages_with_departures(): void
    {
        $package = $this->createPackage();
        $configuredDate = now()->addDays(30)->toDateString();

        \DB::table('departure_dates')->insert([
            'package_id' => $package->id,
            'departure_date' => $configuredDate,
            'total_seats' => 4,
            'available_seats' => 4,
            'is_active' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->postJson('/api/bookings', [
            'package_id' => $package->id,
            'customer_name' => 'Test Traveller',
            'customer_email' => 'traveller@example.test',
            'customer_phone' => '9999999999',
            'travel_date' => $configuredDate,
            'adults' => 1,
            'children' => 0,
            'payment_method' => 'pay_later',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('travel_date');

        $this->assertDatabaseCount('bookings', 0);
    }

    public function test_booking_reserves_departure_seats_and_uses_the_package_stay_multiplier(): void
    {
        $package = $this->createPackage();
        $package->update([
            'stay_options' => [
                ['name' => 'Premium', 'multiplier' => 1.25],
            ],
        ]);
        $departureDate = now()->addDays(30)->toDateString();
        \DB::table('departure_dates')->insert([
            'package_id' => $package->id,
            'departure_date' => $departureDate,
            'total_seats' => 4,
            'available_seats' => 4,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->postJson('/api/bookings', [
            'package_id' => $package->id,
            'customer_name' => 'Test Traveller',
            'customer_email' => 'traveller@example.test',
            'customer_phone' => '9999999999',
            'travel_date' => $departureDate,
            'adults' => 2,
            'children' => 0,
            'variant' => 'Premium',
            'payment_method' => 'pay_later',
        ])->assertCreated()
            ->assertJsonPath('fare.subtotal', 30000);

        $this->assertDatabaseHas('departure_dates', [
            'package_id' => $package->id,
            'available_seats' => 2,
        ]);
    }

    public function test_booking_uses_central_tax_child_and_default_stay_pricing_settings(): void
    {
        $package = $this->createPackage();
        $package->update(['price' => 10000]);
        WebsiteSetting::updateOrCreate(['key' => 'pricing_tax_percent'], ['value' => '10']);
        WebsiteSetting::updateOrCreate(['key' => 'pricing_child_multiplier'], ['value' => '0.5']);
        WebsiteSetting::updateOrCreate(['key' => 'pricing_premium_multiplier'], ['value' => '1.5']);

        $this->postJson('/api/bookings', [
            'package_id' => $package->id,
            'customer_name' => 'Test Traveller',
            'customer_email' => 'traveller@example.test',
            'customer_phone' => '9999999999',
            'travel_date' => now()->addDays(30)->toDateString(),
            'adults' => 2,
            'children' => 1,
            'variant' => 'Premium',
            'payment_method' => 'pay_later',
        ])->assertCreated()
            ->assertJsonPath('fare.subtotal', 37500)
            ->assertJsonPath('fare.tax', 3750)
            ->assertJsonPath('fare.total', 41250);
    }

    public function test_online_booking_is_not_marked_paid_without_gateway_verification(): void
    {
        $package = $this->createPackage();

        $booking = $this->postJson('/api/bookings', [
            'package_id' => $package->id,
            'customer_name' => 'Test Traveller',
            'customer_email' => 'traveller@example.test',
            'customer_phone' => '9999999999',
            'travel_date' => now()->addDays(30)->toDateString(),
            'adults' => 1,
            'children' => 0,
            'payment_method' => 'card',
        ])->assertCreated()
            ->assertJsonPath('booking.payment_status', 'pending_payment')
            ->json('booking');

        $this->assertDatabaseHas('bookings', [
            'id' => $booking['id'],
            'payment_method' => 'card',
            'payment_status' => 'pending_payment',
        ]);
    }

    private function createPackage(): TravelPackage
    {
        $destination = $this->createIndiaDestination();

        return TravelPackage::create([
            'destination_id' => $destination->id,
            'title' => 'Test India Package',
            'slug' => 'test-india-package',
            'location' => 'India',
            'duration_days' => 4,
            'price' => 12000,
            'is_active' => true,
        ]);
    }

    private function createIndiaDestination(): Destination
    {
        return Destination::create([
            'name' => 'Test Destination',
            'slug' => 'test-destination',
            'region' => 'India',
            'is_active' => true,
        ]);
    }
}

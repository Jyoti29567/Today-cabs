<?php

namespace Tests\Feature;

use App\Models\Coupon;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SaleCouponBannerTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_cms_exposes_the_active_featured_coupon_and_end_of_sale_day(): void
    {
        Coupon::create($this->couponData([
            'code' => 'SALE25',
            'starts_at' => today()->toDateString(),
            'expires_at' => today()->toDateString(),
            'show_in_banner' => true,
        ]));

        $response = $this->getJson('/api/cms')
            ->assertOk()
            ->assertJsonPath('sale_coupon.code', 'SALE25')
            ->assertJsonPath('sale_coupon.discount_type', 'percentage')
            ->assertJsonPath('sale_coupon.discount_value', 25);

        $this->assertSame(
            '23:59:59',
            date('H:i:s', strtotime($response->json('sale_coupon.ends_at')))
        );
    }

    public function test_public_cms_hides_inactive_or_not_yet_started_featured_coupons(): void
    {
        Coupon::create($this->couponData([
            'code' => 'FUTURE10',
            'starts_at' => today()->addDay()->toDateString(),
            'expires_at' => today()->addDays(2)->toDateString(),
            'show_in_banner' => true,
        ]));

        $this->getJson('/api/cms')
            ->assertOk()
            ->assertJsonPath('sale_coupon', null);
    }

    public function test_admin_can_feature_a_coupon_and_only_one_coupon_is_featured(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
        $previousCoupon = Coupon::create($this->couponData([
            'code' => 'OLD10',
            'starts_at' => today()->toDateString(),
            'expires_at' => today()->addDay()->toDateString(),
            'show_in_banner' => true,
        ]));

        $response = $this->postJson('/api/admin/coupons', [
            'code' => 'NEW20',
            'discount_type' => 'percentage',
            'discount_value' => 20,
            'minimum_amount' => 5000,
            'usage_limit' => 100,
            'starts_at' => today()->toDateString(),
            'expires_at' => today()->addDays(3)->toDateString(),
            'is_active' => true,
            'show_in_banner' => true,
        ])->assertCreated();

        $this->assertDatabaseHas('coupons', [
            'id' => $previousCoupon->id,
            'show_in_banner' => false,
        ]);
        $this->assertDatabaseHas('coupons', [
            'id' => $response->json('data.id'),
            'show_in_banner' => true,
        ]);
    }

    public function test_coupon_remains_valid_through_its_expiration_date(): void
    {
        Coupon::create($this->couponData([
            'code' => 'LASTDAY',
            'starts_at' => today()->subDay()->toDateString(),
            'expires_at' => today()->toDateString(),
        ]));

        $this->postJson('/api/coupons/validate', [
            'code' => 'LASTDAY',
            'subtotal' => 10000,
        ])->assertOk()
            ->assertJsonPath('valid', true);
    }

    private function couponData(array $overrides = []): array
    {
        return array_merge([
            'code' => 'SAVE15',
            'discount_type' => 'percentage',
            'discount_value' => 25,
            'minimum_amount' => 1000,
            'usage_limit' => 100,
            'used_count' => 0,
            'starts_at' => null,
            'expires_at' => today()->addDay()->toDateString(),
            'is_active' => true,
            'show_in_banner' => false,
        ], $overrides);
    }
}

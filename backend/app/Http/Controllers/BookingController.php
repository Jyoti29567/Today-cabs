<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Traveller;
use App\Models\TravelPackage;
use App\Models\WebsiteSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    private function pricingRules(): array
    {
        $stored = WebsiteSetting::whereIn('key', [
            'pricing_tax_percent',
            'pricing_child_multiplier',
            'pricing_premium_multiplier',
            'pricing_deluxe_multiplier',
            'pricing_luxury_multiplier',
        ])->pluck('value', 'key');

        $read = static function (string $key, float $default, float $min, float $max) use ($stored): float {
            $value = $stored->get($key);
            if (! is_numeric($value)) {
                return $default;
            }

            $number = (float) $value;

            return $number >= $min && $number <= $max ? $number : $default;
        };

        return [
            'tax_percent' => $read('pricing_tax_percent', 5, 0, 100),
            'child_multiplier' => $read('pricing_child_multiplier', 0.75, 0, 10),
            'stay_multipliers' => [
                'premium' => $read('pricing_premium_multiplier', 1.18, 0.01, 10),
                'deluxe' => $read('pricing_deluxe_multiplier', 1.18, 0.01, 10),
                'luxury' => $read('pricing_luxury_multiplier', 1.32, 0.01, 10),
            ],
        ];
    }

    public function validateCoupon(Request $request)
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:50'],
            'subtotal' => ['required', 'numeric', 'min:0'],
        ]);

        $coupon = Coupon::where('code', strtoupper(trim($data['code'])))
            ->where('is_active', true)
            ->first();

        if (! $coupon) {
            return response()->json(['valid' => false, 'message' => 'Invalid or inactive coupon code.'], 422);
        }
        if ($coupon->starts_at && $coupon->starts_at->startOfDay()->isFuture()) {
            return response()->json(['valid' => false, 'message' => 'This coupon is not active yet.'], 422);
        }
        if ($coupon->expires_at && $coupon->expires_at->endOfDay()->isPast()) {
            return response()->json(['valid' => false, 'message' => 'This coupon has expired.'], 422);
        }
        if ($coupon->usage_limit && $coupon->used_count >= $coupon->usage_limit) {
            return response()->json(['valid' => false, 'message' => 'Coupon usage limit has been reached.'], 422);
        }

        $subtotal = (float) $data['subtotal'];
        if ($subtotal < (float) $coupon->minimum_amount) {
            return response()->json([
                'valid' => false,
                'message' => 'Minimum booking amount of ₹'.number_format((float) $coupon->minimum_amount).' required.',
            ], 422);
        }

        $discount = $coupon->discount_type === 'percentage'
            ? round($subtotal * ((float) $coupon->discount_value / 100), 2)
            : min((float) $coupon->discount_value, $subtotal);

        return response()->json([
            'valid' => true,
            'code' => $coupon->code,
            'discount_type' => $coupon->discount_type,
            'discount_value' => (float) $coupon->discount_value,
            'discount_amount' => $discount,
            'message' => "Coupon {$coupon->code} applied! You save ₹".number_format($discount).'.',
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'package_id' => ['nullable', 'required_without:activity_id', 'exists:packages,id'],
            'activity_id' => ['nullable', 'required_without:package_id', 'exists:activities,id'],
            'customer_name' => ['required', 'string', 'max:100'],
            'customer_email' => ['required', 'email', 'max:150'],
            'customer_phone' => ['required', 'string', 'max:20'],
            'travel_date' => ['required', 'date', 'after_or_equal:today'],
            'adults' => ['required', 'integer', 'min:1', 'max:20'],
            'children' => ['nullable', 'integer', 'min:0', 'max:20'],
            'variant' => ['nullable', 'string', 'max:80'],
            'coupon' => ['nullable', 'string', 'max:50'],
            'payment_method' => ['nullable', 'string', 'in:upi,card,netbanking,pay_later'],
            'travellers' => ['nullable', 'array'],
        ]);

        $package = ! empty($data['package_id']) ? TravelPackage::with('destination')->findOrFail($data['package_id']) : null;
        $activity = ! empty($data['activity_id']) ? Activity::with('destination')->findOrFail($data['activity_id']) : null;

        if ($package && $package->destination?->region !== 'India') {
            throw ValidationException::withMessages(['package_id' => ['Only domestic Indian packages can be booked.']]);
        }
        if ($activity && $activity->destination?->region !== 'India') {
            throw ValidationException::withMessages(['activity_id' => ['Only domestic Indian activities can be booked.']]);
        }

        $adults = (int) $data['adults'];
        $children = (int) ($data['children'] ?? 0);
        $variant = $data['variant'] ?? ($activity ? '07:00 AM Morning Slot' : 'Standard');
        $pricingRules = $this->pricingRules();

        if ($package) {
            $unitPrice = (float) $package->price;
            $stayOption = collect($package->stay_options ?? [])->first(
                fn ($option) => ($option['name'] ?? null) === $variant
            );
            $variantKey = strtolower($variant);
            $fallbackMultiplier = $pricingRules['stay_multipliers'][$variantKey] ?? 1;
            $optionMultiplier = $stayOption['multiplier'] ?? null;
            $multiplier = is_numeric($optionMultiplier) && (float) $optionMultiplier > 0
                ? (float) $optionMultiplier
                : $fallbackMultiplier;
            $unitPrice = round($unitPrice * $multiplier, 2);
            $subtotal = round($unitPrice * ($adults + $children * $pricingRules['child_multiplier']), 2);
        } else {
            $unitPrice = (float) $activity->price;
            $subtotal = round($unitPrice * ($adults + $children * $pricingRules['child_multiplier']), 2);
        }

        $discount = 0;
        $appliedCoupon = null;

        if (! empty($data['coupon'])) {
            $coupon = Coupon::where('code', strtoupper(trim($data['coupon'])))
                ->where('is_active', true)
                ->first();
            if (
                $coupon
                && (! $coupon->starts_at || ! $coupon->starts_at->startOfDay()->isFuture())
                && (! $coupon->expires_at || ! $coupon->expires_at->endOfDay()->isPast())
                && $subtotal >= (float) $coupon->minimum_amount
                && (! $coupon->usage_limit || $coupon->used_count < $coupon->usage_limit)
            ) {
                $discount = $coupon->discount_type === 'percentage'
                    ? round($subtotal * ((float) $coupon->discount_value / 100), 2)
                    : min((float) $coupon->discount_value, $subtotal);
                $appliedCoupon = $coupon;
            }
        }

        $tax = round(max(0, $subtotal - $discount) * $pricingRules['tax_percent'] / 100, 2);
        $total = round(max(0, $subtotal - $discount) + $tax, 2);
        $authUser = $request->user('sanctum');
        $paymentMethod = $data['payment_method'] ?? 'upi';
        $paymentStatus = $paymentMethod === 'pay_later' ? 'pending_collection' : 'pending_payment';

        $booking = DB::transaction(function () use ($data, $package, $activity, $subtotal, $tax, $discount, $total, $authUser, $adults, $children, $variant, $appliedCoupon, $paymentMethod, $paymentStatus) {
            if ($package) {
                $departureQuery = DB::table('departure_dates')
                    ->where('package_id', $package->id)
                    ->whereDate('departure_date', $data['travel_date']);
                $departure = (clone $departureQuery)->lockForUpdate()->first();
                $hasScheduledDepartures = DB::table('departure_dates')
                    ->where('package_id', $package->id)
                    ->exists();
                $travellerCount = $adults + $children;

                if ($hasScheduledDepartures && ! $departure) {
                    throw ValidationException::withMessages(['travel_date' => ['Please select one of this package’s available departure dates.']]);
                }
                if ($departure && (! $departure->is_active || $departure->available_seats < $travellerCount)) {
                    throw ValidationException::withMessages(['travel_date' => ['Not enough seats are available for this departure date.']]);
                }
                if ($departure) {
                    $reservedSeats = DB::table('departure_dates')
                        ->where('id', $departure->id)
                        ->where('is_active', true)
                        ->where('available_seats', '>=', $travellerCount)
                        ->decrement('available_seats', $travellerCount);
                    if ($reservedSeats !== 1) {
                        throw ValidationException::withMessages(['travel_date' => ['Not enough seats are available for this departure date.']]);
                    }
                }
            }

            if ($appliedCoupon) {
                $appliedCoupon->increment('used_count');
            }

            $sequence = (Booking::max('id') ?? 0) + 1;
            $booking = Booking::create([
                'booking_reference' => 'TDC'.now()->format('ymd').str_pad((string) $sequence, 5, '0', STR_PAD_LEFT),
                'user_id' => $authUser?->id,
                'package_id' => $package?->id,
                'activity_id' => $activity?->id,
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'],
                'customer_phone' => $data['customer_phone'],
                'travel_date' => $data['travel_date'],
                'adults' => $adults,
                'children' => $children,
                'variant' => $variant,
                'subtotal' => $subtotal,
                'tax' => $tax,
                'discount' => $discount,
                'total' => $total,
                'status' => 'confirmed',
                'payment_status' => $paymentStatus,
                'payment_method' => $paymentMethod,
            ]);

            foreach (($data['travellers'] ?? []) as $traveller) {
                if (! empty($traveller['name'])) {
                    Traveller::create([
                        'booking_id' => $booking->id,
                        'name' => $traveller['name'],
                        'age' => $traveller['age'] ?? null,
                        'gender' => $traveller['gender'] ?? null,
                        'id_type' => $traveller['id_type'] ?? null,
                        'id_number' => $traveller['id_number'] ?? null,
                    ]);
                }
            }

            return $booking;
        });

        return response()->json([
            'success' => true,
            'booking' => $booking->load(['package', 'activity', 'travellers']),
            'fare' => [
                'subtotal' => $subtotal,
                'tax' => $tax,
                'discount' => $discount,
                'total' => $total,
            ],
        ], 201);
    }

    public function mine(Request $request)
    {
        $bookings = Booking::with(['package.destination', 'activity.destination', 'travellers'])
            ->where(function ($q) use ($request) {
                $q->where('user_id', $request->user()->id)
                    ->orWhere('customer_email', $request->user()->email);
            })
            ->orderByDesc('created_at')
            ->paginate((int) $request->integer('per_page', 6));

        return response()->json($bookings);
    }

    public function show(Request $request, string $reference)
    {
        $booking = Booking::with(['package.destination', 'activity.destination', 'travellers'])
            ->where('booking_reference', $reference)
            ->when(! $request->user()?->is_admin, function ($q) use ($request) {
                $q->where(function ($sub) use ($request) {
                    $sub->where('user_id', $request->user()?->id)
                        ->orWhere('customer_email', $request->user()?->email);
                });
            })
            ->firstOrFail();

        return response()->json(['data' => $booking]);
    }

    public function cancel(Request $request, string $reference)
    {
        $booking = Booking::where('booking_reference', $reference)
            ->where(function ($q) use ($request) {
                $q->where('user_id', $request->user()->id)
                    ->orWhere('customer_email', $request->user()->email);
            })
            ->firstOrFail();

        if ($booking->status === 'cancelled') {
            return response()->json(['message' => 'Booking is already cancelled.'], 422);
        }

        $booking->update(['status' => 'cancelled']);

        return response()->json(['success' => true, 'data' => $booking->fresh()->load(['package', 'activity'])]);
    }
}

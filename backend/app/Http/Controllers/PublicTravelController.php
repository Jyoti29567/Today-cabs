<?php

namespace App\Http\Controllers;

use App\Models\{Activity, Banner, Blog, Category, Destination, Faq, Review, Testimonial, TravelPackage, WebsiteSetting};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PublicTravelController extends Controller
{
    public function destinations(Request $request)
    {
        $query = Destination::query()
            ->where('is_active', true)
            ->where('region', 'India')
            ->withCount([
                'packages' => fn ($q) => $q->where('is_active', true),
                'activities' => fn ($q) => $q->where('is_active', true),
            ]);

        if ($request->filled('region') && strtolower((string) $request->input('region')) !== 'india') {
            return response()->json(['data' => [], 'total' => 0, 'current_page' => 1, 'last_page' => 1]);
        }

        if ($request->filled('featured')) {
            $query->where('is_featured', true);
        }

        if ($request->filled('q')) {
            $q = trim((string) $request->input('q'));
            $query->where(function ($sub) use ($q) {
                $sub->where('name', 'like', "%{$q}%")
                    ->orWhere('overview', 'like', "%{$q}%");
            });
        }

        $query->orderByDesc('is_featured')->orderBy('sort_order')->orderBy('name');

        if ($request->filled('per_page') || $request->filled('page')) {
            return response()->json($query->paginate((int) $request->integer('per_page', 9)));
        }

        return response()->json(['data' => $query->get()]);
    }

    public function destination(Request $request, string $slug)
    {
        $destination = Destination::where('slug', $slug)
            ->where('region', 'India')
            ->where('is_active', true)
            ->withCount([
                'packages' => fn ($q) => $q->where('is_active', true),
                'activities' => fn ($q) => $q->where('is_active', true),
            ])
            ->firstOrFail();

        $packages = TravelPackage::with(['destination', 'category', 'images'])
            ->where('destination_id', $destination->id)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderByDesc('is_featured')
            ->orderByDesc('review_count')
            ->paginate((int) $request->integer('per_page', 6));

        $activities = Activity::with('destination')
            ->where('destination_id', $destination->id)
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $destination,
            'packages' => $packages,
            'activities' => $activities,
        ]);
    }

    public function categories()
    {
        return response()->json([
            'data' => Category::where('is_active', true)
                ->withCount(['packages' => fn ($q) => $q->where('is_active', true)->whereHas('destination', fn ($d) => $d->where('region', 'India'))])
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function packages(Request $request)
    {
        $query = TravelPackage::with(['destination', 'category', 'images', 'itineraries'])
            ->where('is_active', true)
            ->whereHas('destination', fn ($destination) => $destination->where('region', 'India')->where('is_active', true));

        if ($request->filled('q')) {
            $q = trim((string) $request->input('q'));
            $query->where(function ($sub) use ($q) {
                $sub->where('title', 'like', "%{$q}%")
                    ->orWhere('location', 'like', "%{$q}%")
                    ->orWhere('overview', 'like', "%{$q}%")
                    ->orWhereHas('destination', fn ($d) => $d->where('name', 'like', "%{$q}%"))
                    ->orWhereHas('category', fn ($c) => $c->where('name', 'like', "%{$q}%"));
            });
        }

        if ($request->filled('destination')) {
            $dest = strtolower(trim((string) $request->input('destination')));
            $query->whereHas('destination', fn ($d) => $d->where('slug', $dest)->orWhere('name', 'like', "%{$dest}%"));
        }

        if ($request->filled('category')) {
            $rawCat = strtolower(trim((string) $request->input('category')));
            $categoryAliases = [
                'honeymoon-packages' => 'honeymoon',
                'adventure-tours' => 'adventure',
                'weekend-getaways' => 'weekend',
                'family-holidays' => 'family',
                'beach' => 'beaches',
                'beaches' => 'beaches',
            ];
            if ($rawCat === 'deals') {
                $query->whereColumn('old_price', '>', 'price');
            } elseif ($rawCat === 'group-tours') {
                $query->where(function ($sub) {
                    $sub->where('badge', 'like', '%Group%')
                        ->orWhere('duration_days', '>=', 6);
                });
            } elseif ($rawCat === 'mice') {
                $query->whereHas('category', fn ($c) => $c->whereIn('slug', ['heritage', 'adventure', 'family']));
            } elseif (!in_array($rawCat, ['packages', 'india-tour-packages', 'all', 'wishlist'], true)) {
                $mapped = $categoryAliases[$rawCat] ?? $rawCat;
                $query->whereHas('category', fn ($c) => $c->where('slug', $mapped)->orWhere('name', 'like', "%{$mapped}%"));
            }
        }

        if ($request->filled('min_price')) {
            $query->where('price', '>=', (float) $request->input('min_price'));
        }

        if ($request->filled('max_price')) {
            $query->where('price', '<=', (float) $request->input('max_price'));
        }

        if ($request->filled('duration')) {
            $dur = (string) $request->input('duration');
            if ($dur === 'short' || $dur === '1-4') {
                $query->where('duration_days', '<=', 4);
            } elseif ($dur === 'medium' || $dur === '5-7') {
                $query->whereBetween('duration_days', [5, 7]);
            } elseif ($dur === 'long' || $dur === '8+') {
                $query->where('duration_days', '>=', 8);
            }
        }

        if ($request->filled('min_rating')) {
            $query->where('rating', '>=', (float) $request->input('min_rating'));
        }

        if ($request->filled('slugs')) {
            $slugs = array_filter(explode(',', (string) $request->input('slugs')));
            if (!empty($slugs)) {
                $query->whereIn('slug', $slugs);
            }
        }

        $sort = (string) $request->input('sort', 'popular');
        if ($sort === 'price_low' || $sort === 'low') {
            $query->orderBy('price');
        } elseif ($sort === 'price_high' || $sort === 'high') {
            $query->orderByDesc('price');
        } elseif ($sort === 'rating') {
            $query->orderByDesc('rating')->orderByDesc('review_count');
        } elseif ($sort === 'duration') {
            $query->orderBy('duration_days');
        } else {
            $query->orderBy('sort_order')->orderByDesc('is_featured')->orderByDesc('review_count');
        }

        return response()->json($query->paginate((int) $request->integer('per_page', 9)));
    }

    public function package(string $slug)
    {
        $package = TravelPackage::with([
            'destination',
            'category',
            'images',
            'itineraries',
        ])
            ->where('slug', $slug)
            ->where('is_active', true)
            ->whereHas('destination', fn ($destination) => $destination->where('region', 'India')->where('is_active', true))
            ->firstOrFail();

        $departureDates = DB::table('departure_dates')
            ->where('package_id', $package->id)
            ->where('is_active', true)
            ->where('available_seats', '>', 0)
            ->whereDate('departure_date', '>=', now()->toDateString())
            ->orderBy('departure_date')
            ->limit(6)
            ->get();

        $reviews = Review::where('package_id', $package->id)
            ->where('is_published', true)
            ->orderByDesc('created_at')
            ->paginate(5);

        $allRatings = Review::where('package_id', $package->id)
            ->where('is_published', true)
            ->pluck('rating');
        $ratingBreakdown = [];
        foreach ([5, 4, 3, 2, 1] as $star) {
            $ratingBreakdown[(string) $star] = $allRatings->filter(fn ($r) => (int) round((float) $r) === $star)->count();
        }

        $popularReviews = Review::where('package_id', $package->id)
            ->where('is_published', true)
            ->orderByDesc('is_popular')
            ->orderByDesc('rating')
            ->limit(4)
            ->get();

        $destinationActivities = Activity::with('destination')
            ->where('destination_id', $package->destination_id)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->limit(6)
            ->get();

        $relatedPackages = TravelPackage::with(['destination', 'category'])
            ->where('id', '!=', $package->id)
            ->where('is_active', true)
            ->whereHas('destination', fn ($d) => $d->where('region', 'India')->where('is_active', true))
            ->orderByRaw('CASE WHEN destination_id = ? THEN 0 ELSE 1 END', [$package->destination_id])
            ->orderByDesc('is_featured')
            ->limit(4)
            ->get();

        return response()->json([
            'data' => $package,
            'departure_dates' => $departureDates,
            'reviews' => $reviews,
            'popular_reviews' => $popularReviews,
            'rating_breakdown' => $ratingBreakdown,
            'destination_activities' => $destinationActivities,
            'related_packages' => $relatedPackages,
        ]);
    }

    public function packageReviews(Request $request, string $slug)
    {
        $package = TravelPackage::where('slug', $slug)
            ->where('is_active', true)
            ->whereHas('destination', fn ($d) => $d->where('region', 'India'))
            ->firstOrFail();

        $reviews = Review::where('package_id', $package->id)
            ->where('is_published', true)
            ->orderByDesc('created_at')
            ->paginate((int) $request->integer('per_page', 5));

        return response()->json($reviews);
    }

    public function activities(Request $request)
    {
        $query = Activity::with('destination')
            ->where('is_active', true)
            ->whereHas('destination', fn ($d) => $d->where('region', 'India')->where('is_active', true));

        if ($request->filled('q')) {
            $q = trim((string) $request->input('q'));
            $query->where(function ($sub) use ($q) {
                $sub->where('name', 'like', "%{$q}%")
                    ->orWhere('description', 'like', "%{$q}%")
                    ->orWhereHas('destination', fn ($d) => $d->where('name', 'like', "%{$q}%"));
            });
        }

        if ($request->filled('destination')) {
            $dest = strtolower(trim((string) $request->input('destination')));
            $query->whereHas('destination', fn ($d) => $d->where('slug', $dest)->orWhere('name', 'like', "%{$dest}%"));
        }

        if ($request->filled('max_price')) {
            $query->where('price', '<=', (float) $request->input('max_price'));
        }

        $sort = (string) $request->input('sort', 'popular');
        if ($sort === 'price_low' || $sort === 'low') {
            $query->orderBy('price');
        } elseif ($sort === 'price_high' || $sort === 'high') {
            $query->orderByDesc('price');
        } else {
            $query->orderBy('id');
        }

        return response()->json($query->paginate((int) $request->integer('per_page', 9)));
    }

    public function activity(string $slug)
    {
        $activity = Activity::with('destination')
            ->where('slug', $slug)
            ->where('is_active', true)
            ->whereHas('destination', fn ($d) => $d->where('region', 'India')->where('is_active', true))
            ->firstOrFail();

        $related = Activity::with('destination')
            ->where('id', '!=', $activity->id)
            ->where('is_active', true)
            ->whereHas('destination', fn ($d) => $d->where('region', 'India')->where('is_active', true))
            ->orderByRaw('CASE WHEN destination_id = ? THEN 0 ELSE 1 END', [$activity->destination_id])
            ->limit(4)
            ->get();

        return response()->json([
            'data' => $activity,
            'related_activities' => $related,
            'time_slots' => ['07:00 AM Morning Slot', '10:30 AM Midday Slot', '03:30 PM Sunset Slot'],
            'highlights' => !empty($activity->highlights) ? $activity->highlights : [
                'Instant Confirmation & Digital Voucher',
                'Verified Local Captain & Safety Gear',
                'Zero Hidden Charges',
                'Free Rescheduling up to 24 hrs prior',
            ],
        ]);
    }

    public function blogs(Request $request)
    {
        $query = Blog::where('region', 'India')
            ->where('status', 'published');

        if ($request->filled('q')) {
            $q = trim((string) $request->input('q'));
            $query->where(function ($sub) use ($q) {
                $sub->where('title', 'like', "%{$q}%")
                    ->orWhere('excerpt', 'like', "%{$q}%")
                    ->orWhere('content', 'like', "%{$q}%");
            });
        }

        return response()->json($query->orderByDesc('published_at')->paginate((int) $request->integer('per_page', 6)));
    }

    public function blog(string $slug)
    {
        $blog = Blog::where('slug', $slug)
            ->where('region', 'India')
            ->where('status', 'published')
            ->firstOrFail();

        $related = Blog::where('id', '!=', $blog->id)
            ->where('region', 'India')
            ->where('status', 'published')
            ->orderByDesc('published_at')
            ->limit(3)
            ->get();

        return response()->json(['data' => $blog, 'related' => $related]);
    }

    public function faqs()
    {
        return response()->json(['data' => Faq::where('is_active', true)->orderBy('sort_order')->get()]);
    }

    public function testimonials()
    {
        return response()->json(['data' => Testimonial::where('region', 'India')->where('is_active', true)->orderByDesc('is_featured')->orderBy('sort_order')->get()]);
    }

    public function banners()
    {
        return response()->json(['data' => Banner::where('is_active', true)->orderBy('sort_order')->get()]);
    }

    public function settings()
    {
        $defaults = [
            'trust_travellers' => '50,000+',
            'trust_travellers_label' => 'Happy India travellers',
            'trust_states' => '12+ States',
            'trust_states_label' => 'Domestic India specialists',
            'trust_rating' => '4.8 / 5',
            'trust_rating_label' => 'Verified guest rating',
            'trust_support' => '24/7 Support',
            'trust_support_label' => 'Dedicated local trip captains',
            'hero_badge' => '★ 4.8 Rated • 50,000+ Happy Travellers • 100% Curated India Trips',
            'hero_title' => "It's time for new India Adventures",
            'hero_subtitle' => 'Discover handpicked Indian tour packages, mountain expeditions & local experiences',
            'home_packages_kicker' => 'CURATED FOR YOU',
            'home_packages_title' => 'Handpicked India holiday packages',
            'home_collections_kicker' => 'TRAVEL BY STYLE',
            'home_collections_title' => 'Curated India collections',
            'home_support_kicker' => 'RAJASTHAN TRIP SUPPORT',
            'home_support_title' => 'Personal support for a smoother Rajasthan trip',
            'home_support_intro' => 'From pickup coordination to itinerary questions, get clear guidance from the TodayCabs team for your Rajasthan journey.',
            'home_support_cta' => 'Request a callback',
            'home_faqs_kicker' => 'GOT QUESTIONS?',
            'home_faqs_title' => 'Frequently asked questions',
            'home_faqs_subtitle' => 'Find quick answers about custom holidays, booking support and planning your India trip.',
        ];

        $settings = WebsiteSetting::whereIn('key', array_keys($defaults))->pluck('value', 'key');

        return response()->json([
            'data' => collect($defaults)->mapWithKeys(fn ($default, $key) => [$key => $settings->get($key, $default)])->all(),
        ]);
    }
}

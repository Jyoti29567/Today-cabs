<?php

namespace App\Http\Controllers;

use App\Mail\EnquiryMessageMail;
use App\Models\Activity;
use App\Models\Banner;
use App\Models\Blog;
use App\Models\Booking;
use App\Models\Category;
use App\Models\ContentPage;
use App\Models\ContentSection;
use App\Models\Coupon;
use App\Models\DepartureDate;
use App\Models\Destination;
use App\Models\Enquiry;
use App\Models\Faq;
use App\Models\Itinerary;
use App\Models\Media;
use App\Models\NewsletterSubscriber;
use App\Models\PackageImage;
use App\Models\Review;
use App\Models\Testimonial;
use App\Models\TravelPackage;
use App\Models\User;
use App\Models\WebsiteSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AdminController extends Controller
{
    private function authorizeAdmin(Request $request): void
    {
        abort_unless($request->user()?->is_admin, 403, 'Forbidden');
    }

    private array $resources = [
        'customers' => User::class,
        'destinations' => Destination::class,
        'categories' => Category::class,
        'packages' => TravelPackage::class,
        'package_images' => PackageImage::class,
        'itineraries' => Itinerary::class,
        'departure_dates' => DepartureDate::class,
        'activities' => Activity::class,
        'bookings' => Booking::class,
        'enquiries' => Enquiry::class,
        'blogs' => Blog::class,
        'reviews' => Review::class,
        'faqs' => Faq::class,
        'banners' => Banner::class,
        'coupons' => Coupon::class,
        'testimonials' => Testimonial::class,
        'subscribers' => NewsletterSubscriber::class,
    ];

    public function dashboard(Request $request)
    {
        $this->authorizeAdmin($request);

        $totalRevenue = (float) Booking::where('status', '!=', 'cancelled')->sum('total');
        $paidRevenue = (float) Booking::where('status', '!=', 'cancelled')->where('payment_status', 'paid')->sum('total');
        $confirmedCount = Booking::where('status', 'confirmed')->count();
        $pendingCount = Booking::where('status', 'pending')->count();
        $cancelledCount = Booking::where('status', 'cancelled')->count();

        return response()->json([
            'data' => [
                'customers' => User::where('is_admin', false)->count(),
                'destinations' => Destination::where('region', 'India')->count(),
                'packages' => TravelPackage::whereHas('destination', fn ($d) => $d->where('region', 'India'))->count(),
                'active_packages' => TravelPackage::where('is_active', true)->whereHas('destination', fn ($d) => $d->where('region', 'India'))->count(),
                'featured_packages' => TravelPackage::where('is_featured', true)->where('is_active', true)->count(),
                'activities' => Activity::where('is_active', true)->count(),
                'bookings' => Booking::count(),
                'total_revenue' => $totalRevenue,
                'paid_revenue' => $paidRevenue,
                'booking_status' => [
                    'confirmed' => $confirmedCount,
                    'pending' => $pendingCount,
                    'cancelled' => $cancelledCount,
                ],
                'new_enquiries' => Enquiry::where('status', 'new')->count(),
                'subscribers' => NewsletterSubscriber::where('is_active', true)->count(),
                'blogs' => Blog::where('region', 'India')->count(),
                'reviews' => Review::count(),
                'pending_reviews' => Review::where('is_published', false)->count(),
                'pages' => ContentPage::count(),
                'sections' => ContentSection::count(),
                'media' => Media::count(),
                'coupons' => Coupon::where('is_active', true)->count(),
                'recent_bookings' => Booking::with(['package', 'activity'])->orderByDesc('created_at')->limit(6)->get(),
                'recent_enquiries' => Enquiry::orderByDesc('created_at')->limit(6)->get(),
            ],
        ]);
    }

    public function settings(Request $request)
    {
        $this->authorizeAdmin($request);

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

    public function updateSettings(Request $request)
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'trust_travellers' => ['required', 'string', 'max:80'],
            'trust_travellers_label' => ['nullable', 'string', 'max:120'],
            'trust_states' => ['required', 'string', 'max:80'],
            'trust_states_label' => ['nullable', 'string', 'max:120'],
            'trust_rating' => ['required', 'string', 'max:80'],
            'trust_rating_label' => ['nullable', 'string', 'max:120'],
            'trust_support' => ['required', 'string', 'max:80'],
            'trust_support_label' => ['nullable', 'string', 'max:120'],
            'hero_badge' => ['required', 'string', 'max:255'],
            'hero_title' => ['required', 'string', 'max:160'],
            'hero_subtitle' => ['required', 'string', 'max:255'],
            'home_packages_kicker' => ['nullable', 'string', 'max:100'],
            'home_packages_title' => ['nullable', 'string', 'max:180'],
            'home_collections_kicker' => ['nullable', 'string', 'max:100'],
            'home_collections_title' => ['nullable', 'string', 'max:180'],
            'home_support_kicker' => ['nullable', 'string', 'max:100'],
            'home_support_title' => ['nullable', 'string', 'max:180'],
            'home_support_intro' => ['nullable', 'string', 'max:500'],
            'home_support_cta' => ['nullable', 'string', 'max:80'],
            'home_faqs_kicker' => ['nullable', 'string', 'max:100'],
            'home_faqs_title' => ['nullable', 'string', 'max:180'],
            'home_faqs_subtitle' => ['nullable', 'string', 'max:300'],
        ]);

        foreach ($validated as $key => $value) {
            WebsiteSetting::updateOrCreate(['key' => $key], ['value' => (string) ($value ?? '')]);
        }

        return response()->json(['success' => true, 'data' => $validated]);
    }

    public function index(Request $request, string $resource)
    {
        $this->authorizeAdmin($request);
        abort_unless(isset($this->resources[$resource]), 404);

        $model = $this->resources[$resource];
        $query = $model::query();

        if ($resource === 'customers') {
            $query->where('is_admin', false)->withCount('bookings');
        } elseif ($resource === 'destinations') {
            $query->where('region', 'India')->withCount(['packages', 'activities']);
        } elseif ($resource === 'categories') {
            $query->withCount('packages');
        } elseif ($resource === 'packages') {
            $query->with(['destination', 'category', 'images', 'itineraries', 'departureDates']);
        } elseif ($resource === 'activities') {
            $query->with('destination');
        } elseif ($resource === 'bookings') {
            $query->with(['package', 'activity', 'travellers']);
        } elseif ($resource === 'itineraries') {
            $query->with('package');
            if ($request->filled('package_id')) {
                $query->where('package_id', (int) $request->input('package_id'));
            }
        } elseif ($resource === 'package_images') {
            if ($request->filled('package_id')) {
                $query->where('package_id', (int) $request->input('package_id'));
            }
        } elseif ($resource === 'departure_dates') {
            $query->with('package');
            if ($request->filled('package_id')) {
                $query->where('package_id', (int) $request->input('package_id'));
            }
        } elseif ($resource === 'reviews') {
            $query->with('package');
        }

        if ($request->filled('status') && in_array($resource, ['bookings', 'enquiries', 'blogs'], true)) {
            $query->where('status', trim((string) $request->input('status')));
        }

        if ($request->filled('q')) {
            $q = trim((string) $request->input('q'));
            $query->where(function ($sub) use ($q, $model) {
                foreach ((new $model)->getFillable() as $column) {
                    if (in_array($column, ['name', 'title', 'slug', 'status', 'booking_reference', 'customer_name', 'customer_email', 'email', 'phone', 'destination', 'location', 'code', 'question', 'caption'], true)) {
                        $sub->orWhere($column, 'like', "%{$q}%");
                    }
                }
            });
        }

        $perPage = (int) $request->integer('per_page', 10);

        if (in_array($resource, ['itineraries', 'package_images', 'departure_dates'], true)) {
            $orderColumn = match ($resource) {
                'itineraries' => 'day_number',
                'package_images' => 'sort_order',
                default => 'departure_date',
            };

            return response()->json($query->orderBy($orderColumn)->orderBy('id')->paginate($perPage));
        }

        return response()->json($query->orderByDesc('id')->paginate($perPage));
    }

    public function store(Request $request, string $resource)
    {
        $this->authorizeAdmin($request);
        abort_unless(isset($this->resources[$resource]), 404);
        abort_if($resource === 'customers', 405, 'Customer accounts are created through customer registration.');

        $model = $this->resources[$resource];
        $instance = new $model;
        $fillable = $instance->getFillable();
        $data = match ($resource) {
            'packages' => $this->validatePackage($request),
            'departure_dates' => $this->validateDepartureDate($request),
            'categories' => $this->validateCategory($request),
            'coupons' => $this->validateAdminCoupon($request),
            default => $request->only($fillable),
        };

        if (in_array($resource, ['destinations', 'blogs', 'testimonials'], true)) {
            $data['region'] = 'India';
        }
        if ($resource === 'blogs' && ($data['status'] ?? '') === 'published' && empty($data['published_at'])) {
            $data['published_at'] = now();
        }
        if (in_array($resource, ['packages', 'activities'], true)) {
            foreach (['highlights', 'inclusions', 'exclusions'] as $listField) {
                if (isset($data[$listField]) && is_string($data[$listField])) {
                    $separator = str_contains($data[$listField], "\n") ? "\n" : ',';
                    $data[$listField] = array_values(array_filter(array_map('trim', explode($separator, $data[$listField]))));
                }
            }
        }
        if ($resource === 'itineraries') {
            foreach (['meals', 'activities'] as $listField) {
                if (isset($data[$listField]) && is_string($data[$listField])) {
                    $data[$listField] = array_values(array_filter(array_map('trim', explode(',', $data[$listField]))));
                }
            }
        }
        if (in_array($resource, ['packages', 'blogs'], true) && empty($data['slug']) && ! empty($data['title'])) {
            $data['slug'] = strtolower(trim(preg_replace('/[^A-Za-z0-9]+/', '-', $data['title']), '-'));
        }
        if (in_array($resource, ['destinations', 'categories', 'activities'], true) && empty($data['slug']) && ! empty($data['name'])) {
            $data['slug'] = strtolower(trim(preg_replace('/[^A-Za-z0-9]+/', '-', $data['name']), '-'));
        }

        $created = $resource === 'coupons'
            ? DB::transaction(function () use ($model, $data) {
                $coupon = $model::create($data);
                if ($coupon->show_in_banner) {
                    Coupon::where('id', '!=', $coupon->id)->where('show_in_banner', true)->update(['show_in_banner' => false]);
                }

                return $coupon;
            })
            : $model::create($data);

        return response()->json(['success' => true, 'data' => $created], 201);
    }

    public function update(Request $request, string $resource, int $id)
    {
        $this->authorizeAdmin($request);
        abort_unless(isset($this->resources[$resource]), 404);

        $model = $this->resources[$resource];
        $instance = $resource === 'customers'
            ? User::where('is_admin', false)->findOrFail($id)
            : $model::findOrFail($id);
        $data = match ($resource) {
            'packages' => $this->validatePackage($request, $instance),
            'departure_dates' => $this->validateDepartureDate($request, $instance),
            'categories' => $this->validateCategory($request, $instance),
            'customers' => $this->validateCustomer($request, $instance),
            'coupons' => $this->validateAdminCoupon($request, $instance),
            default => $request->only($instance->getFillable()),
        };
        if (in_array($resource, ['destinations', 'blogs', 'testimonials'], true)) {
            $data['region'] = 'India';
        }
        if (in_array($resource, ['packages', 'activities'], true)) {
            foreach (['highlights', 'inclusions', 'exclusions'] as $listField) {
                if (isset($data[$listField]) && is_string($data[$listField])) {
                    $separator = str_contains($data[$listField], "\n") ? "\n" : ',';
                    $data[$listField] = array_values(array_filter(array_map('trim', explode($separator, $data[$listField]))));
                }
            }
        }
        if ($resource === 'itineraries') {
            foreach (['meals', 'activities'] as $listField) {
                if (isset($data[$listField]) && is_string($data[$listField])) {
                    $data[$listField] = array_values(array_filter(array_map('trim', explode(',', $data[$listField]))));
                }
            }
        }
        if ($resource === 'coupons') {
            $instance = DB::transaction(function () use ($instance, $data) {
                $instance->update($data);
                if ($instance->show_in_banner) {
                    Coupon::where('id', '!=', $instance->id)->where('show_in_banner', true)->update(['show_in_banner' => false]);
                }

                return $instance->fresh();
            });
        } else {
            $instance->update($data);
        }

        return response()->json(['success' => true, 'data' => $instance->fresh()]);
    }

    public function showCustomer(Request $request, int $id)
    {
        $this->authorizeAdmin($request);
        $customer = User::where('is_admin', false)
            ->with(['bookings' => fn ($query) => $query
                ->with(['package', 'activity', 'travellers'])
                ->orderByDesc('created_at')])
            ->findOrFail($id);

        return response()->json(['success' => true, 'data' => $customer]);
    }

    public function export(Request $request, string $resource)
    {
        $this->authorizeAdmin($request);
        $search = trim((string) $request->input('q', ''));
        $status = trim((string) $request->input('status', ''));

        if ($resource === 'bookings') {
            $query = Booking::with(['package', 'activity']);
            if ($status !== '') {
                $query->where('status', $status);
            }
            if ($search !== '') {
                $query->where(function ($builder) use ($search) {
                    $builder->where('booking_reference', 'like', "%{$search}%")
                        ->orWhere('customer_name', 'like', "%{$search}%")
                        ->orWhere('customer_email', 'like', "%{$search}%")
                        ->orWhere('customer_phone', 'like', "%{$search}%");
                });
            }
            $headers = ['Booking reference', 'Customer', 'Email', 'Phone', 'Trip', 'Travel date', 'Adults', 'Children', 'Option', 'Subtotal', 'Tax', 'Discount', 'Total', 'Payment method', 'Payment status', 'Booking status', 'Created at'];
            $mapRow = static fn (Booking $booking) => [
                $booking->booking_reference,
                $booking->customer_name,
                $booking->customer_email,
                $booking->customer_phone,
                $booking->package?->title ?? $booking->activity?->name ?? 'India Trip',
                $booking->travel_date?->toDateString(),
                $booking->adults,
                $booking->children,
                $booking->variant,
                $booking->subtotal,
                $booking->tax,
                $booking->discount,
                $booking->total,
                $booking->payment_method,
                $booking->payment_status,
                $booking->status,
                $booking->created_at?->toDateTimeString(),
            ];
        } elseif ($resource === 'customers') {
            $query = User::where('is_admin', false)->withCount('bookings');
            if ($search !== '') {
                $query->where(function ($builder) use ($search) {
                    $builder->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            }
            $headers = ['Customer', 'Email', 'Phone', 'Bookings', 'Joined'];
            $mapRow = static fn (User $customer) => [
                $customer->name,
                $customer->email,
                $customer->phone,
                $customer->bookings_count,
                $customer->created_at?->toDateTimeString(),
            ];
        } elseif ($resource === 'enquiries') {
            $query = Enquiry::query();
            if ($status !== '') {
                $query->where('status', $status);
            }
            if ($search !== '') {
                $query->where(function ($builder) use ($search) {
                    $builder->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('destination', 'like', "%{$search}%");
                });
            }
            $headers = ['Name', 'Email', 'Phone', 'Destination', 'Travel date', 'Travellers', 'Type', 'Source', 'Status', 'Created at'];
            $mapRow = static fn (Enquiry $enquiry) => [
                $enquiry->name,
                $enquiry->email,
                $enquiry->phone,
                $enquiry->destination,
                $enquiry->travel_date,
                $enquiry->travellers,
                $enquiry->type,
                $enquiry->mode,
                $enquiry->status,
                $enquiry->created_at?->toDateTimeString(),
            ];
        } else {
            abort(404);
        }

        return response()->streamDownload(function () use ($query, $headers, $mapRow) {
            $stream = fopen('php://output', 'w');
            if ($stream === false) {
                throw new \RuntimeException('Unable to open the CSV output stream.');
            }

            fwrite($stream, "\xEF\xBB\xBF");
            $this->writeCsvRow($stream, $headers);
            $query->chunkById(500, function ($records) use ($stream, $mapRow) {
                foreach ($records as $record) {
                    $this->writeCsvRow($stream, $mapRow($record));
                }
            });
            fclose($stream);
        }, "todaycabs-{$resource}-".now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function destroy(Request $request, string $resource, int $id)
    {
        $this->authorizeAdmin($request);
        abort_unless(isset($this->resources[$resource]), 404);

        $model = $this->resources[$resource];
        $model::findOrFail($id)->delete();

        return response()->json(['success' => true]);
    }

    public function updateEnquiry(Request $request, int $id)
    {
        $this->authorizeAdmin($request);
        $enquiry = Enquiry::findOrFail($id);
        $enquiry->update($request->only(['status', 'assignment', 'internal_notes', 'follow_up_at', 'type']));

        return response()->json(['success' => true, 'data' => $enquiry]);
    }

    public function emailEnquiry(Request $request, int $id)
    {
        $this->authorizeAdmin($request);
        $enquiry = Enquiry::findOrFail($id);

        $validated = $request->validate([
            'message' => ['required', 'string', 'max:5000'],
        ]);

        if (! $enquiry->email) {
            return response()->json(['message' => 'This enquiry does not have an email address.'], 422);
        }

        if (in_array(config('mail.default'), ['log', 'array'], true)) {
            return response()->json([
                'message' => 'Outgoing email is not configured. Configure SMTP before sending customer messages.',
            ], 503);
        }

        Mail::to($enquiry->email)->send(new EnquiryMessageMail($enquiry->name, $validated['message']));

        return response()->json(['success' => true, 'message' => 'Customer email sent.']);
    }

    private function validateAdminCoupon(Request $request, ?Coupon $coupon = null): array
    {
        $required = $coupon ? 'sometimes' : 'required';
        $uniqueCode = Rule::unique('coupons', 'code');
        if ($coupon) {
            $uniqueCode->ignore($coupon->id);
        }

        return $request->validate([
            'code' => [$required, 'string', 'max:50', $uniqueCode],
            'discount_type' => [$required, Rule::in(['percentage', 'fixed'])],
            'discount_value' => [$required, 'numeric', 'min:0'],
            'minimum_amount' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'usage_limit' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'starts_at' => ['sometimes', 'nullable', 'date'],
            'expires_at' => [
                Rule::requiredIf($request->boolean('show_in_banner')),
                'nullable',
                'date',
                'after_or_equal:starts_at',
            ],
            'is_active' => ['sometimes', 'boolean'],
            'show_in_banner' => ['sometimes', 'boolean'],
        ]);
    }

    private function validatePackage(Request $request, ?TravelPackage $package = null): array
    {
        $required = $package ? 'sometimes' : 'required';

        return $request->validate([
            'destination_id' => [$required, 'integer', 'exists:destinations,id'],
            'category_id' => ['sometimes', 'nullable', 'integer', 'exists:categories,id'],
            'title' => [$required, 'string', 'max:160'],
            'slug' => ['sometimes', 'nullable', 'string', 'max:180', Rule::unique('packages', 'slug')->ignore($package?->id)],
            'location' => [$required, 'string', 'max:255'],
            'duration_days' => [$required, 'integer', 'min:1', 'max:90'],
            'price' => [$required, 'numeric', 'min:0'],
            'old_price' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'rating' => ['sometimes', 'numeric', 'min:0', 'max:5'],
            'review_count' => ['sometimes', 'integer', 'min:0'],
            'badge' => ['sometimes', 'nullable', 'string', 'max:100'],
            'overview' => ['sometimes', 'nullable', 'string'],
            'short_description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'highlights' => ['sometimes', 'nullable', 'array'],
            'highlights.*' => ['string', 'max:255'],
            'inclusions' => ['sometimes', 'nullable', 'array'],
            'inclusions.*' => ['string', 'max:500'],
            'exclusions' => ['sometimes', 'nullable', 'array'],
            'exclusions.*' => ['string', 'max:500'],
            'duration_options' => ['sometimes', 'nullable', 'array'],
            'stay_options' => ['sometimes', 'nullable', 'array'],
            'stay_options.*.name' => ['required_with:stay_options', 'string', 'max:80'],
            'stay_options.*.description' => ['nullable', 'string', 'max:1000'],
            'stay_options.*.badge' => ['nullable', 'string', 'max:100'],
            'stay_options.*.multiplier' => ['nullable', 'numeric', 'min:0.01', 'max:10'],
            'stay_options.*.amenities' => ['nullable', 'array'],
            'stay_options.*.amenities.*' => ['string', 'max:255'],
            'stay_options.*.image' => ['nullable', 'string', 'max:500'],
            'transfers_info' => ['sometimes', 'nullable', 'array'],
            'transfers_info.summary' => ['nullable', 'string', 'max:1000'],
            'transfers_info.pickup' => ['nullable', 'string', 'max:255'],
            'transfers_info.drop' => ['nullable', 'string', 'max:255'],
            'transfers_info.vehicle' => ['nullable', 'string', 'max:255'],
            'transfers_info.airport_transfer' => ['nullable', 'string', 'max:1000'],
            'transfers_info.railway_transfer' => ['nullable', 'string', 'max:1000'],
            'transfers_info.local_sightseeing' => ['nullable', 'string', 'max:1000'],
            'transfers_info.private_cab' => ['nullable', 'string', 'max:1000'],
            'transfers_info.shared_transfer' => ['nullable', 'string', 'max:1000'],
            'transfers_info.notes' => ['nullable', 'array'],
            'transfers_info.notes.*' => ['string', 'max:1000'],
            'know_before_you_go' => ['sometimes', 'nullable', 'array'],
            'know_before_you_go.*' => ['string', 'max:1000'],
            'policies' => ['sometimes', 'nullable', 'array'],
            'policies.*' => ['nullable', 'array'],
            'policies.*.*' => ['string', 'max:1000'],
            'tourism_info' => ['sometimes', 'nullable', 'string', 'max:10000'],
            'cover_image' => ['sometimes', 'nullable', 'string', 'max:500'],
            'meta_title' => ['sometimes', 'nullable', 'string', 'max:160'],
            'meta_description' => ['sometimes', 'nullable', 'string', 'max:320'],
            'meta_keywords' => ['sometimes', 'nullable', 'string', 'max:255'],
            'canonical_url' => ['sometimes', 'nullable', 'url', 'max:500'],
            'og_image' => ['sometimes', 'nullable', 'string', 'max:500'],
            'is_indexable' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_featured' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
    }

    private function validateDepartureDate(Request $request, ?DepartureDate $departure = null): array
    {
        $required = $departure ? 'sometimes' : 'required';
        $packageId = $request->input('package_id', $departure?->package_id);
        $uniqueDate = Rule::unique('departure_dates', 'departure_date')
            ->where(fn ($query) => $query->where('package_id', $packageId));
        if ($departure) {
            $uniqueDate->ignore($departure->id);
        }
        $data = $request->validate([
            'package_id' => [$required, 'integer', 'exists:packages,id'],
            'departure_date' => [$required, 'date', $uniqueDate],
            'total_seats' => [$required, 'integer', 'min:1', 'max:10000'],
            'available_seats' => [$required, 'integer', 'min:0', 'max:10000'],
            'price' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $totalSeats = $data['total_seats'] ?? $departure?->total_seats;
        $availableSeats = $data['available_seats'] ?? $departure?->available_seats;
        if ($totalSeats !== null && $availableSeats !== null && $availableSeats > $totalSeats) {
            throw ValidationException::withMessages([
                'available_seats' => ['Available seats cannot exceed total seats.'],
            ]);
        }

        return $data;
    }

    private function validateCategory(Request $request, ?Category $category = null): array
    {
        $required = $category ? 'sometimes' : 'required';

        return $request->validate([
            'name' => [$required, 'string', 'max:120'],
            'slug' => ['sometimes', 'nullable', 'string', 'max:140', Rule::unique('categories', 'slug')->ignore($category?->id)],
            'icon' => ['sometimes', 'nullable', 'string', 'max:80'],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'image' => ['sometimes', 'nullable', 'string', 'max:500'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
    }

    private function validateCustomer(Request $request, ?User $customer = null): array
    {
        $required = $customer ? 'sometimes' : 'required';

        return $request->validate([
            'name' => [$required, 'string', 'max:255'],
            'email' => [$required, 'email', 'max:255', Rule::unique('users', 'email')->ignore($customer?->id)],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
            'avatar' => ['sometimes', 'nullable', 'string', 'max:500'],
        ]);
    }

    private function writeCsvRow($stream, array $values): void
    {
        $safeValues = array_map(static function ($value) {
            $value = (string) ($value ?? '');

            return preg_match('/^[\s]*[=+\-@]/', $value) ? "'".$value : $value;
        }, $values);

        fputcsv($stream, $safeValues);
    }
}

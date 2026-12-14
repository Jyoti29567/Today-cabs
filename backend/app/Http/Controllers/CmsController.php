<?php

namespace App\Http\Controllers;

use App\Models\ContentPage;
use App\Models\ContentSection;
use App\Models\Coupon;
use App\Models\Media;
use App\Models\WebsiteSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CmsController extends Controller
{
    private const KEYS = [
        'site_name', 'logo', 'favicon', 'sale_strip_text', 'sale_strip_badge', 'header_india_label', 'header_contact',
        'footer_description', 'footer_address', 'footer_phone', 'footer_email', 'footer_hours', 'footer_copyright',
        'whatsapp_number', 'newsletter_heading', 'newsletter_description', 'newsletter_subtext', 'newsletter_button',
        'social_facebook', 'social_instagram', 'social_youtube', 'social_linkedin',
        'seo_title', 'seo_description', 'seo_keywords', 'seo_og_image', 'seo_canonical_url', 'seo_indexable',
        'hero_badge', 'hero_title', 'hero_subtitle',
        'trust_travellers', 'trust_travellers_label', 'trust_states', 'trust_states_label',
        'trust_rating', 'trust_rating_label', 'trust_support', 'trust_support_label',
        'home_packages_kicker', 'home_packages_title', 'home_collections_kicker', 'home_collections_title',
        'home_support_kicker', 'home_support_title', 'home_support_intro', 'home_support_cta',
        'home_support_phone', 'home_support_cta_link', 'home_support_note',
        'home_support_chat_heading', 'home_support_chat_subheading', 'home_support_compose',
        'home_himalayan_promo_enabled', 'home_himalayan_kicker', 'home_himalayan_brand', 'home_himalayan_cta',
        'pricing_tax_percent', 'pricing_child_multiplier', 'pricing_premium_multiplier',
        'pricing_deluxe_multiplier', 'pricing_luxury_multiplier',
        'home_faqs_kicker', 'home_faqs_title', 'home_faqs_subtitle',
        'global_cta_title', 'global_cta_text', 'global_cta_label', 'global_cta_link',
    ];

    private const DEFAULTS = [
        'site_name' => 'TodayCabs',
        'logo' => '/todaycabs-logo-transparent.png',
        'favicon' => '/favicon.png',
        'sale_strip_text' => 'INDIA FESTIVE SALE • Save up to 40% off on curated domestic trips',
        'sale_strip_badge' => '',
        'header_india_label' => 'India Tours',
        'header_contact' => '+91 9286615147',
        'footer_description' => 'Curated India holiday packages, local adventure activities, reliable cab transfers and 24/7 trip support across India.',
        'footer_address' => 'India',
        'footer_phone' => '+91 9286615147',
        'footer_email' => 'info@todaycabs.com',
        'footer_hours' => 'Daily, 9:00 AM–9:00 PM',
        'footer_copyright' => '© 2026 TodayCabs India Holidays. All rights reserved.',
        'whatsapp_number' => '919286615147',
        'newsletter_heading' => 'Get exclusive India holiday deals & seasonal guides',
        'newsletter_description' => 'INDIA TRAVEL UPDATES',
        'newsletter_subtext' => 'Travel inspiration, limited offers and planning tips—sent occasionally.',
        'newsletter_button' => 'Subscribe',
        'seo_title' => 'TodayCabs | Curated India Holiday Packages',
        'seo_description' => 'Discover handpicked India tour packages, activities and destinations.',
        'seo_keywords' => 'India tours, holiday packages, activities',
        'seo_indexable' => '1',
        'hero_badge' => '★ 4.8 Rated • 50,000+ Happy Travellers • 100% Curated India Trips',
        'hero_title' => "It's time for new India Adventures",
        'hero_subtitle' => 'Discover handpicked Indian tour packages, mountain expeditions & local experiences',
        'trust_travellers' => '50,000+',
        'trust_travellers_label' => 'Happy India travellers',
        'trust_states' => '12+ States',
        'trust_states_label' => 'Domestic India specialists',
        'trust_rating' => '4.8 / 5',
        'trust_rating_label' => 'Verified guest rating',
        'trust_support' => '24/7 Support',
        'trust_support_label' => 'Dedicated local trip captains',
        'home_packages_kicker' => 'CURATED FOR YOU',
        'home_packages_title' => 'Handpicked India holiday packages',
        'home_collections_kicker' => 'TRAVEL BY STYLE',
        'home_collections_title' => 'Curated India collections',
        'home_support_kicker' => 'RAJASTHAN TRIP SUPPORT',
        'home_support_title' => 'Personal support for a smoother Rajasthan trip',
        'home_support_intro' => 'From pickup coordination to itinerary questions, get clear guidance from the TodayCabs team for your Rajasthan journey.',
        'home_support_cta' => 'Request a callback',
        'home_support_phone' => '+91 9286615147',
        'home_support_cta_link' => '',
        'home_support_note' => 'Thoughtful trip planning, with help when you need it.',
        'home_support_chat_heading' => 'TodayCabs Travel Support',
        'home_support_chat_subheading' => 'Rajasthan trip assistance',
        'home_support_compose' => 'Ask about your trip',
        'home_himalayan_promo_enabled' => '1',
        'home_himalayan_kicker' => 'CURATED HIMALAYAN ESCAPES',
        'home_himalayan_brand' => 'TODAYCABS INDIA TOURS',
        'home_himalayan_cta' => 'Explore this trip',
        'pricing_tax_percent' => '5',
        'pricing_child_multiplier' => '0.75',
        'pricing_premium_multiplier' => '1.18',
        'pricing_deluxe_multiplier' => '1.18',
        'pricing_luxury_multiplier' => '1.32',
        'home_faqs_kicker' => 'GOT QUESTIONS?',
        'home_faqs_title' => 'Frequently asked questions',
        'home_faqs_subtitle' => 'Find quick answers about custom holidays, booking support and planning your India trip.',
        'global_cta_title' => 'Plan your perfect India holiday',
        'global_cta_text' => 'Speak to a travel expert for a personalised itinerary.',
        'global_cta_label' => 'Request a callback',
        'global_cta_link' => '/contact-us',
    ];

    private function authorizeAdmin(Request $request): void
    {
        abort_unless($request->user()?->is_admin, 403, 'Forbidden');
    }

    private function settings(): array
    {
        $stored = WebsiteSetting::whereIn('key', self::KEYS)->pluck('value', 'key');

        return collect(self::KEYS)->mapWithKeys(fn ($key) => [$key => $stored->get($key, self::DEFAULTS[$key] ?? '')])->all();
    }

    private function featuredSaleCoupon(): ?array
    {
        $coupon = Coupon::query()
            ->where('is_active', true)
            ->where('show_in_banner', true)
            ->whereNotNull('expires_at')
            ->where(function ($query) {
                $query->whereNull('starts_at')->orWhereDate('starts_at', '<=', today());
            })
            ->where(function ($query) {
                $query->whereNull('expires_at')->orWhereDate('expires_at', '>=', today());
            })
            ->where(function ($query) {
                $query->whereNull('usage_limit')->orWhereColumn('used_count', '<', 'usage_limit');
            })
            ->orderBy('expires_at')
            ->first();

        if (! $coupon) {
            return null;
        }

        return [
            'code' => $coupon->code,
            'discount_type' => $coupon->discount_type,
            'discount_value' => (float) $coupon->discount_value,
            'ends_at' => $coupon->expires_at?->endOfDay()->toIso8601String(),
        ];
    }

    public function public()
    {
        return response()->json([
            'settings' => $this->settings(),
            'sections' => ContentSection::where('is_active', true)->orderBy('sort_order')->get(),
            'sale_coupon' => $this->featuredSaleCoupon(),
        ]);
    }

    public function page(string $slug)
    {
        return response()->json(['data' => ContentPage::where('slug', $slug)->where('status', 'published')->firstOrFail()]);
    }

    public function index(Request $request)
    {
        $this->authorizeAdmin($request);

        return response()->json([
            'settings' => $this->settings(),
            'pages' => ContentPage::orderBy('sort_order')->orderBy('title')->get(),
            'sections' => ContentSection::orderBy('location')->orderBy('sort_order')->get(),
        ]);
    }

    public function updateSettings(Request $request)
    {
        $this->authorizeAdmin($request);
        $validated = $request->validate([
            'site_name' => ['required', 'string', 'max:100'],
            'logo' => ['nullable', 'string', 'max:500'],
            'favicon' => ['nullable', 'string', 'max:500'],
            'sale_strip_text' => ['nullable', 'string', 'max:255'],
            'sale_strip_badge' => ['nullable', 'string', 'max:100'],
            'header_india_label' => ['nullable', 'string', 'max:60'],
            'header_contact' => ['nullable', 'string', 'max:80'],
            'footer_description' => ['nullable', 'string', 'max:1000'],
            'footer_address' => ['nullable', 'string', 'max:255'],
            'footer_phone' => ['nullable', 'string', 'max:80'],
            'footer_email' => ['nullable', 'email', 'max:150'],
            'footer_hours' => ['nullable', 'string', 'max:120'],
            'footer_copyright' => ['nullable', 'string', 'max:255'],
            'whatsapp_number' => ['nullable', 'regex:/^[0-9]{8,15}$/'],
            'newsletter_heading' => ['nullable', 'string', 'max:255'],
            'newsletter_description' => ['nullable', 'string', 'max:255'],
            'newsletter_subtext' => ['nullable', 'string', 'max:255'],
            'newsletter_button' => ['nullable', 'string', 'max:50'],
            'social_facebook' => ['nullable', 'url', 'max:500'],
            'social_instagram' => ['nullable', 'url', 'max:500'],
            'social_youtube' => ['nullable', 'url', 'max:500'],
            'social_linkedin' => ['nullable', 'url', 'max:500'],
            'seo_title' => ['nullable', 'string', 'max:160'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'seo_keywords' => ['nullable', 'string', 'max:255'],
            'seo_og_image' => ['nullable', 'string', 'max:500'],
            'seo_canonical_url' => ['nullable', 'url', 'max:500'],
            'seo_indexable' => ['nullable', 'boolean'],
            'hero_badge' => ['nullable', 'string', 'max:255'],
            'hero_title' => ['nullable', 'string', 'max:160'],
            'hero_subtitle' => ['nullable', 'string', 'max:255'],
            'trust_travellers' => ['nullable', 'string', 'max:80'],
            'trust_travellers_label' => ['nullable', 'string', 'max:120'],
            'trust_states' => ['nullable', 'string', 'max:80'],
            'trust_states_label' => ['nullable', 'string', 'max:120'],
            'trust_rating' => ['nullable', 'string', 'max:80'],
            'trust_rating_label' => ['nullable', 'string', 'max:120'],
            'trust_support' => ['nullable', 'string', 'max:80'],
            'trust_support_label' => ['nullable', 'string', 'max:120'],
            'home_packages_kicker' => ['nullable', 'string', 'max:100'],
            'home_packages_title' => ['nullable', 'string', 'max:180'],
            'home_collections_kicker' => ['nullable', 'string', 'max:100'],
            'home_collections_title' => ['nullable', 'string', 'max:180'],
            'home_support_kicker' => ['nullable', 'string', 'max:100'],
            'home_support_title' => ['nullable', 'string', 'max:180'],
            'home_support_intro' => ['nullable', 'string', 'max:500'],
            'home_support_cta' => ['nullable', 'string', 'max:80'],
            'home_support_phone' => ['nullable', 'string', 'max:80'],
            'home_support_cta_link' => ['nullable', 'string', 'max:500'],
            'home_support_note' => ['nullable', 'string', 'max:255'],
            'home_support_chat_heading' => ['nullable', 'string', 'max:120'],
            'home_support_chat_subheading' => ['nullable', 'string', 'max:120'],
            'home_support_compose' => ['nullable', 'string', 'max:120'],
            'home_himalayan_promo_enabled' => ['nullable', 'boolean'],
            'home_himalayan_kicker' => ['nullable', 'string', 'max:100'],
            'home_himalayan_brand' => ['nullable', 'string', 'max:100'],
            'home_himalayan_cta' => ['nullable', 'string', 'max:80'],
            'pricing_tax_percent' => ['sometimes', 'numeric', 'min:0', 'max:100'],
            'pricing_child_multiplier' => ['sometimes', 'numeric', 'min:0', 'max:10'],
            'pricing_premium_multiplier' => ['sometimes', 'numeric', 'min:0.01', 'max:10'],
            'pricing_deluxe_multiplier' => ['sometimes', 'numeric', 'min:0.01', 'max:10'],
            'pricing_luxury_multiplier' => ['sometimes', 'numeric', 'min:0.01', 'max:10'],
            'home_faqs_kicker' => ['nullable', 'string', 'max:100'],
            'home_faqs_title' => ['nullable', 'string', 'max:180'],
            'home_faqs_subtitle' => ['nullable', 'string', 'max:300'],
            'global_cta_title' => ['nullable', 'string', 'max:160'],
            'global_cta_text' => ['nullable', 'string', 'max:500'],
            'global_cta_label' => ['nullable', 'string', 'max:80'],
            'global_cta_link' => ['nullable', 'string', 'max:500'],
        ]);

        foreach ($validated as $key => $value) {
            $storedValue = is_bool($value) ? ($value ? '1' : '0') : (string) $value;
            WebsiteSetting::updateOrCreate(['key' => $key], ['value' => $storedValue]);
        }

        return response()->json(['success' => true, 'data' => $this->settings()]);
    }

    public function storePage(Request $request)
    {
        $this->authorizeAdmin($request);
        $data = $this->validatePage($request);
        $data['slug'] = Str::slug($data['slug'] ?: $data['title']);

        return response()->json(['success' => true, 'data' => ContentPage::create($data)], 201);
    }

    public function updatePage(Request $request, ContentPage $page)
    {
        $this->authorizeAdmin($request);
        $data = $this->validatePage($request, $page);
        $data['slug'] = Str::slug($data['slug'] ?: $data['title']);
        $page->update($data);

        return response()->json(['success' => true, 'data' => $page->fresh()]);
    }

    public function destroyPage(Request $request, ContentPage $page)
    {
        $this->authorizeAdmin($request);
        $page->delete();

        return response()->json(['success' => true]);
    }

    private function validatePage(Request $request, ?ContentPage $page = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'slug' => ['nullable', 'string', 'max:160', Rule::unique('content_pages', 'slug')->ignore($page?->id)],
            'kicker' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:5000'],
            'content' => ['nullable', 'string'],
            'image' => ['nullable', 'string', 'max:500'],
            'template_data' => ['nullable', 'array', 'max:80'],
            'template_data.*' => ['nullable', 'string', 'max:1000'],
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'meta_keywords' => ['nullable', 'string', 'max:255'],
            'canonical_url' => ['nullable', 'url', 'max:500'],
            'og_image' => ['nullable', 'string', 'max:500'],
            'is_indexable' => ['boolean'],
            'status' => ['required', 'in:draft,published'],
            'sort_order' => ['integer', 'min:0'],
        ]);
    }

    public function storeSection(Request $request)
    {
        $this->authorizeAdmin($request);
        $data = $this->validateSection($request);
        $data['key'] = Str::slug($data['key'] ?: ($data['location'].'-'.($data['title'] ?? 'section')));

        return response()->json(['success' => true, 'data' => ContentSection::create($data)], 201);
    }

    public function updateSection(Request $request, ContentSection $section)
    {
        $this->authorizeAdmin($request);
        $data = $this->validateSection($request, $section);
        $section->update($data);

        return response()->json(['success' => true, 'data' => $section->fresh()]);
    }

    public function destroySection(Request $request, ContentSection $section)
    {
        $this->authorizeAdmin($request);
        $section->delete();

        return response()->json(['success' => true]);
    }

    public function reorderSections(Request $request)
    {
        $this->authorizeAdmin($request);
        $data = $request->validate([
            'items' => ['required', 'array'],
            'items.*.id' => ['required', 'integer', 'exists:content_sections,id'],
            'items.*.sort_order' => ['required', 'integer', 'min:0'],
        ]);
        DB::transaction(fn () => collect($data['items'])->each(fn ($item) => ContentSection::whereKey($item['id'])->update(['sort_order' => $item['sort_order']])));

        return response()->json(['success' => true]);
    }

    private function validateSection(Request $request, ?ContentSection $section = null): array
    {
        return $request->validate([
            'location' => ['required', 'string', 'max:80'],
            'key' => ['nullable', 'string', 'max:120', Rule::unique('content_sections', 'key')->ignore($section?->id)],
            'type' => ['required', 'string', 'max:80'],
            'title' => ['nullable', 'string', 'max:160'],
            'subtitle' => ['nullable', 'string', 'max:1000'],
            'content' => ['nullable', 'string'],
            'image' => ['nullable', 'string', 'max:500'],
            'link' => ['nullable', 'string', 'max:500'],
            'link_label' => ['nullable', 'string', 'max:80'],
            'data' => ['nullable', 'array'],
            'data.destination_slugs' => ['sometimes', 'array', 'max:20'],
            'data.destination_slugs.*' => ['string', 'max:120'],
            'data.package_ids' => ['sometimes', 'nullable', 'array', 'max:100'],
            'data.package_ids.*' => ['integer', 'exists:packages,id'],
            'data.role' => ['sometimes', Rule::in(['user', 'team'])],
            'data.icon' => ['sometimes', Rule::in(['map', 'mapPin', 'calendar', 'phone', 'help'])],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);
    }

    public function media(Request $request)
    {
        $this->authorizeAdmin($request);
        $query = Media::query()->orderByDesc('id');
        if ($request->filled('q')) {
            $q = '%'.trim((string) $request->input('q')).'%';
            $query->where(fn ($builder) => $builder->where('name', 'like', $q)->orWhere('alt_text', 'like', $q));
        }

        return response()->json($query->paginate((int) $request->integer('per_page', 24)));
    }

    public function uploadMedia(Request $request)
    {
        $this->authorizeAdmin($request);
        $data = $request->validate([
            'file' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,avif', 'max:5120'],
            'alt_text' => ['nullable', 'string', 'max:255'],
        ]);
        $file = $data['file'];
        $path = $file->store('cms', 'public');
        $dimensions = @getimagesize($file->getRealPath());
        $media = Media::create([
            'name' => $file->getClientOriginalName(),
            'disk' => 'public',
            'path' => $path,
            'url' => Storage::disk('public')->url($path),
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'width' => $dimensions[0] ?? null,
            'height' => $dimensions[1] ?? null,
            'alt_text' => $data['alt_text'] ?? '',
        ]);

        return response()->json(['success' => true, 'data' => $media], 201);
    }

    public function updateMedia(Request $request, Media $media)
    {
        $this->authorizeAdmin($request);
        $media->update($request->validate(['alt_text' => ['nullable', 'string', 'max:255']]));

        return response()->json(['success' => true, 'data' => $media->fresh()]);
    }

    public function destroyMedia(Request $request, Media $media)
    {
        $this->authorizeAdmin($request);
        $used = DB::table('website_settings')->where('value', $media->url)->exists()
            || ContentPage::where('image', $media->url)->orWhere('og_image', $media->url)->exists()
            || ContentSection::where('image', $media->url)->exists()
            || DB::table('package_images')->where('image', $media->url)->exists()
            || DB::table('packages')->where('cover_image', $media->url)->orWhere('og_image', $media->url)->exists()
            || DB::table('activities')->where('image', $media->url)->orWhere('og_image', $media->url)->exists()
            || DB::table('destinations')->where('hero_image', $media->url)->orWhere('og_image', $media->url)->exists()
            || DB::table('blogs')->where('cover_image', $media->url)->orWhere('og_image', $media->url)->exists()
            || DB::table('banners')->where('image', $media->url)->orWhere('mobile_image', $media->url)->exists()
            || DB::table('testimonials')->where('image', $media->url)->exists();
        if ($used) {
            return response()->json(['message' => 'This media item is currently in use.'], 422);
        }
        Storage::disk($media->disk)->delete($media->path);
        $media->delete();

        return response()->json(['success' => true]);
    }
}

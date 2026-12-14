<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\Banner;
use App\Models\Blog;
use App\Models\Booking;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Destination;
use App\Models\Enquiry;
use App\Models\Faq;
use App\Models\Itinerary;
use App\Models\PackageImage;
use App\Models\Review;
use App\Models\Testimonial;
use App\Models\TravelPackage;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'admin@todaycabs.com'],
            ['name' => 'TodayCabs Admin', 'phone' => '9286615147', 'password' => Hash::make('Admin@123'), 'is_admin' => true]
        );
        $customer = User::updateOrCreate(
            ['email' => 'customer@todaycabs.com'],
            ['name' => 'Demo Customer', 'phone' => '9876543210', 'password' => Hash::make('Customer@123'), 'is_admin' => false]
        );

        // Purge any legacy international records so the platform stays 100% domestic India
        $intlDestIds = Destination::where('region', '!=', 'India')->pluck('id');
        if ($intlDestIds->isNotEmpty()) {
            $intlPkgIds = TravelPackage::whereIn('destination_id', $intlDestIds)->pluck('id');
            if ($intlPkgIds->isNotEmpty()) {
                Booking::whereIn('package_id', $intlPkgIds)->delete();
                TravelPackage::whereIn('id', $intlPkgIds)->delete();
            }
            Activity::whereIn('destination_id', $intlDestIds)->delete();
            Destination::whereIn('id', $intlDestIds)->delete();
        }
        Blog::where('region', '!=', 'India')->delete();
        Testimonial::where('region', '!=', 'India')->delete();

        $categories = [
            ['name' => 'Beaches', 'slug' => 'beaches', 'icon' => '☀'],
            ['name' => 'Adventure', 'slug' => 'adventure', 'icon' => '⛰'],
            ['name' => 'Honeymoon', 'slug' => 'honeymoon', 'icon' => '♡'],
            ['name' => 'Wildlife', 'slug' => 'wildlife', 'icon' => '♧'],
            ['name' => 'Pilgrimage', 'slug' => 'pilgrimage', 'icon' => '✦'],
            ['name' => 'Heritage', 'slug' => 'heritage', 'icon' => '♜'],
            ['name' => 'Family', 'slug' => 'family', 'icon' => '☺'],
            ['name' => 'Weekend', 'slug' => 'weekend', 'icon' => '✈'],
        ];
        foreach ($categories as $category) {
            Category::updateOrCreate(['slug' => $category['slug']], [...$category, 'is_active' => true]);
        }

        $destinations = [
            ['name' => 'Kashmir', 'slug' => 'kashmir', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1200&q=85', 'overview' => 'Snowy Himalayan peaks, shikara rides on Dal Lake, saffron fields in Pampore and alpine meadows in Gulmarg and Pahalgam.', 'best_time' => 'March to October & Dec–Feb for snow', 'is_featured' => true],
            ['name' => 'Ladakh', 'slug' => 'ladakh', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85', 'overview' => 'High mountain passes, ancient Buddhist monasteries, Nubra sand dunes and shimmering blue waters of Pangong Tso.', 'best_time' => 'May to September', 'is_featured' => true],
            ['name' => 'Kerala', 'slug' => 'kerala', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=85', 'overview' => 'Serene Alleppey backwaters, misty Munnar tea plantations, Thekkady wildlife reserves and palm-lined Kovalam beaches.', 'best_time' => 'September to March', 'is_featured' => true],
            ['name' => 'Rajasthan', 'slug' => 'rajasthan', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=85', 'overview' => 'Majestic hilltop forts, royal palaces of Udaipur and Jaipur, Thar desert dunes in Jaisalmer and vibrant bazaars.', 'best_time' => 'October to March', 'is_featured' => true],
            ['name' => 'Himachal Pradesh', 'slug' => 'himachal-pradesh', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=85', 'overview' => 'Pine-clad valleys of Manali, Shimla colonial charm, Spiti Valley monasteries and paragliding capital Bir Billing.', 'best_time' => 'March to June & Oct–Feb', 'is_featured' => true],
            ['name' => 'Uttarakhand', 'slug' => 'uttarakhand', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=85', 'overview' => 'Sacred Ganga aarti in Rishikesh & Haridwar, Nainital lakes, Mussoorie hills, Auli skiing slopes and Himalayan treks.', 'best_time' => 'March to June & Sep–Nov', 'is_featured' => true],
            ['name' => 'Goa', 'slug' => 'goa', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85', 'overview' => 'Golden Arabian Sea beaches, Portuguese heritage churches, Dudhsagar waterfalls, spice plantations and coastal nightlife.', 'best_time' => 'November to February', 'is_featured' => true],
            ['name' => 'Andaman', 'slug' => 'andaman', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1200&q=85', 'overview' => 'Turquoise waters of Radhanagar Beach, vibrant coral reefs for scuba diving, Cellular Jail light show and Neil Island.', 'best_time' => 'October to May', 'is_featured' => true],
            ['name' => 'Sikkim', 'slug' => 'sikkim', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1533158326339-7f3cf2404354?auto=format&fit=crop&w=1200&q=85', 'overview' => 'Views of Mount Kanchenjunga, Tsomgo glacial lake, Yumthang Valley of Flowers and peaceful monasteries in Gangtok and Pelling.', 'best_time' => 'March to May & Oct–Dec', 'is_featured' => false],
            ['name' => 'Meghalaya', 'slug' => 'meghalaya', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85', 'overview' => 'Crystal-clear Umngot River in Dawki, living root bridges of Cherrapunji, misty waterfalls and Asia’s cleanest village Mawlynnong.', 'best_time' => 'October to April', 'is_featured' => false],
            ['name' => 'Varanasi', 'slug' => 'varanasi', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=85', 'overview' => 'Timeless Ganga ghats, morning boat rides, Sarnath Buddhist stupas, Kashi Vishwanath corridor and Ayodhya spiritual circuit.', 'best_time' => 'October to March', 'is_featured' => false],
            ['name' => 'Jim Corbett', 'slug' => 'jim-corbett', 'region' => 'India', 'hero_image' => 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=85', 'overview' => 'India’s oldest national park famous for Royal Bengal tiger safaris, Kosi river resorts, Dhikala grasslands and birdwatching.', 'best_time' => 'November to June', 'is_featured' => false],
        ];
        foreach ($destinations as $destination) {
            Destination::updateOrCreate(['slug' => $destination['slug']], [...$destination, 'is_active' => true]);
        }

        $packageData = [
            ['title' => 'Kashmir Valley Retreat with Gulmarg Gondola', 'slug' => 'kashmir-valley-retreat', 'location' => 'Srinagar • Gulmarg • Pahalgam', 'destination' => 'kashmir', 'duration' => 6, 'price' => 24999, 'old' => 31999, 'rating' => 4.9, 'reviews' => 610, 'badge' => 'Bestseller', 'category' => 'honeymoon', 'image' => 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Dal Lake houseboat stay', 'Gulmarg Phase 1 Gondola', 'Shikara sunset ride']],
            ['title' => 'Ladakh High Pass & Pangong Expedition', 'slug' => 'ladakh-high-pass-adventure', 'location' => 'Leh • Nubra Valley • Pangong', 'destination' => 'ladakh', 'duration' => 7, 'price' => 32999, 'old' => 39999, 'rating' => 4.9, 'reviews' => 428, 'badge' => 'Group Tour', 'category' => 'adventure', 'image' => 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Khardung La pass', 'Nubra Valley luxury camp', 'Pangong Lake sunrise']],
            ['title' => 'Kerala Backwater & Munnar Mist Escape', 'slug' => 'kerala-backwater-escape', 'location' => 'Kochi • Munnar • Alleppey', 'destination' => 'kerala', 'duration' => 5, 'price' => 21999, 'old' => 27999, 'rating' => 4.8, 'reviews' => 512, 'badge' => 'Popular', 'category' => 'family', 'image' => 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Private Alleppey houseboat', 'Munnar tea estate walk', 'Athirappilly waterfall']],
            ['title' => 'Royal Rajasthan Heritage & Desert Trail', 'slug' => 'rajasthan-heritage-trail', 'location' => 'Jaipur • Jodhpur • Udaipur', 'destination' => 'rajasthan', 'duration' => 7, 'price' => 26999, 'old' => 34999, 'rating' => 4.8, 'reviews' => 686, 'badge' => 'Sale', 'category' => 'heritage', 'image' => 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Amber Fort heritage tour', 'Lake Pichola boat cruise', 'Jodhpur Blue City walk']],
            ['title' => 'Manali, Solang & Kasol Himalayan Escape', 'slug' => 'manali-solang-kasol-escape', 'location' => 'Manali • Solang • Atal Tunnel • Kasol', 'destination' => 'himachal-pradesh', 'duration' => 5, 'price' => 14999, 'old' => 19999, 'rating' => 4.7, 'reviews' => 540, 'badge' => 'Trending', 'category' => 'adventure', 'image' => 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Atal Tunnel & Sissu valley', 'Solang snow activities', 'Parvati riverside stay']],
            ['title' => 'Andaman Island Hopping & Scuba Special', 'slug' => 'andaman-island-hopping-scuba', 'location' => 'Port Blair • Havelock • Neil Island', 'destination' => 'andaman', 'duration' => 6, 'price' => 29999, 'old' => 37999, 'rating' => 4.9, 'reviews' => 389, 'badge' => 'Bestseller', 'category' => 'beaches', 'image' => 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Radhanagar Beach sunset', 'Makruzz luxury ferry', 'Elephant Beach snorkeling']],
            ['title' => 'Rishikesh Rafting & Mussoorie Weekend Trip', 'slug' => 'rishikesh-mussoorie-weekend', 'location' => 'Rishikesh • Dehradun • Mussoorie', 'destination' => 'uttarakhand', 'duration' => 3, 'price' => 9499, 'old' => 12999, 'rating' => 4.7, 'reviews' => 415, 'badge' => 'Weekend', 'category' => 'weekend', 'image' => 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=85', 'highlights' => ['16km Ganga rafting', 'Triveni Ghat Ganga Aarti', 'Kempty & Mall Road']],
            ['title' => 'Sikkim & Gangtok Kanchenjunga Delight', 'slug' => 'sikkim-gangtok-kanchenjunga', 'location' => 'Gangtok • Tsomgo • Lachung • Yumthang', 'destination' => 'sikkim', 'duration' => 6, 'price' => 25499, 'old' => 31499, 'rating' => 4.8, 'reviews' => 294, 'badge' => 'Popular', 'category' => 'family', 'image' => 'https://images.unsplash.com/photo-1533158326339-7f3cf2404354?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Tsomgo Lake & Nathula', 'Yumthang Valley snow', 'MG Marg stay']],
            ['title' => 'Goa Beach Villas & Dudhsagar Experience', 'slug' => 'goa-beach-dudhsagar-experience', 'location' => 'North Goa • South Goa • Dudhsagar', 'destination' => 'goa', 'duration' => 4, 'price' => 13999, 'old' => 18499, 'rating' => 4.6, 'reviews' => 478, 'badge' => 'Deal', 'category' => 'beaches', 'image' => 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Dudhsagar jeep safari', 'Spice plantation lunch', 'Sunset Mandovi cruise']],
            ['title' => 'Meghalaya Living Root Bridges & Dawki Tour', 'slug' => 'meghalaya-root-bridges-dawki', 'location' => 'Shillong • Cherrapunji • Dawki', 'destination' => 'meghalaya', 'duration' => 5, 'price' => 22999, 'old' => 27999, 'rating' => 4.9, 'reviews' => 318, 'badge' => 'Trending', 'category' => 'adventure', 'image' => 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Double Decker Root Bridge', 'Dawki crystal river boat', 'Nohkalikai Falls']],
            ['title' => 'Kashi Varanasi & Ayodhya Sacred Circuit', 'slug' => 'varanasi-ayodhya-sacred-circuit', 'location' => 'Varanasi • Sarnath • Ayodhya', 'destination' => 'varanasi', 'duration' => 4, 'price' => 15999, 'old' => 19999, 'rating' => 4.8, 'reviews' => 360, 'badge' => 'Pilgrimage', 'category' => 'pilgrimage', 'image' => 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=900&q=85', 'highlights' => ['VIP Ganga Aarti boat', 'Kashi Vishwanath Darshan', 'Ayodhya Ram Mandir tour']],
            ['title' => 'Jim Corbett Tiger Safari & Nainital Lakes', 'slug' => 'jim-corbett-nainital-wildlife', 'location' => 'Jim Corbett • Nainital • Bhimtal', 'destination' => 'jim-corbett', 'duration' => 4, 'price' => 14499, 'old' => 17999, 'rating' => 4.7, 'reviews' => 275, 'badge' => 'Wildlife', 'category' => 'wildlife', 'image' => 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=900&q=85', 'highlights' => ['2 Gypsies Jungle Safari', 'Kosi riverside resort', 'Naini Lake boating']],
            ['title' => 'Spiti Valley 4x4 Overland Group Expedition', 'slug' => 'spiti-valley-group-expedition', 'location' => 'Shimla • Kalpa • Kaza • Chandratal', 'destination' => 'himachal-pradesh', 'duration' => 8, 'price' => 28999, 'old' => 35999, 'rating' => 4.9, 'reviews' => 245, 'badge' => 'Group Tour', 'category' => 'adventure', 'image' => 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Key Monastery & Hikkim', 'Chandratal Lake camp', 'Experienced road captain']],
            ['title' => 'Udaipur & Mount Abu Romantic Honeymoon', 'slug' => 'udaipur-mount-abu-honeymoon', 'location' => 'Udaipur • Kumbhalgarh • Mount Abu', 'destination' => 'rajasthan', 'duration' => 5, 'price' => 23999, 'old' => 29999, 'rating' => 4.8, 'reviews' => 310, 'badge' => 'Honeymoon', 'category' => 'honeymoon', 'image' => 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Candlelight lakeside dinner', 'City Palace guided tour', 'Nakki Lake sunset']],
            ['title' => 'Coorg, Wayanad & Kerala Wellness Retreat', 'slug' => 'wayanad-kerala-family-retreat', 'location' => 'Wayanad • Kozhikode • Kochi', 'destination' => 'kerala', 'duration' => 5, 'price' => 20499, 'old' => 25499, 'rating' => 4.7, 'reviews' => 210, 'badge' => 'Family', 'category' => 'family', 'image' => 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Banasura Dam cruise', 'Edakkal Caves trek', 'Coffee plantation stay']],
            ['title' => 'Jaisalmer Desert Camp & Jodhpur Weekend', 'slug' => 'jaisalmer-desert-camp-weekend', 'location' => 'Jaisalmer • Sam Sand Dunes • Jodhpur', 'destination' => 'rajasthan', 'duration' => 3, 'price' => 11999, 'old' => 15499, 'rating' => 4.8, 'reviews' => 390, 'badge' => 'Weekend', 'category' => 'weekend', 'image' => 'https://images.unsplash.com/photo-1599661046827-9e474a0a4f6b?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Swiss tent desert camp', 'Sunset camel & jeep safari', 'Folk music & dinner']],
            ['title' => 'Kedarnath & Badrinath Do Dham Yatra', 'slug' => 'kedarnath-badrinath-yatra', 'location' => 'Haridwar • Guptkashi • Kedarnath • Badrinath', 'destination' => 'uttarakhand', 'duration' => 8, 'price' => 27999, 'old' => 33999, 'rating' => 4.9, 'reviews' => 520, 'badge' => 'Pilgrimage', 'category' => 'pilgrimage', 'image' => 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Comfortable mountain cabs', 'Temple darshan assistance', 'All vegetarian meals']],
            ['title' => 'Kashmir Great Lakes & Sonamarg Explorer', 'slug' => 'kashmir-sonamarg-explorer', 'location' => 'Srinagar • Sonamarg • Doodhpathri', 'destination' => 'kashmir', 'duration' => 4, 'price' => 16999, 'old' => 21999, 'rating' => 4.8, 'reviews' => 264, 'badge' => 'Weekend', 'category' => 'weekend', 'image' => 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=85', 'highlights' => ['Thajiwas Glacier pony trail', 'Doodhpathri meadows', 'Mughal gardens tour']],
        ];

        $galleryPools = [
            'destination' => [
                'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1000&q=85',
                'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=85',
                'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=85',
                'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85',
            ],
            'stay' => [
                'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85',
                'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=85',
                'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=85',
            ],
            'activities' => [
                'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=85',
                'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85',
                'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1000&q=85',
            ],
        ];

        $destinationProfiles = [
            'kashmir' => [
                'stays' => ['Standard' => 'Hotel Gulmarg Inn / Dal Lake Deluxe Houseboat (3★)', 'Deluxe' => 'The Vintage Srinagar / Pine Spring Pahalgam (4★)', 'Luxury' => 'Khyber Himalayan Resort / Vivanta Dal View (5★)'],
                'hub' => 'Srinagar Airport (SXR)',
                'vehicle' => 'Private AC Dzire / Innova Crysta (Non-AC in hills)',
                'tips' => ['Carry warm layered jackets even in summer for Gulmarg & Sonamarg.', 'Prepaid SIM cards from outside J&K do not work; carry an Airtel/Jio postpaid SIM.', 'Gondola Phase 1 & 2 tickets sell out early—carry a valid Aadhaar/Passport ID.'],
                'activities' => ['Dal Lake Sunset Shikara Ride & Floating Market', 'Gulmarg Gondola Cable Car to Kongdoori', 'Pahalgam Betaab Valley & Aru Valley Cab Tour', 'Mughal Gardens Heritage Walk (Nishat & Shalimar)'],
            ],
            'ladakh' => [
                'stays' => ['Standard' => 'Leh Heritage Guest House & Nubra Camp (3★)', 'Deluxe' => 'Grand Dragon Boutique / Nubra Organic Retreat (4★)', 'Luxury' => 'The Indus Valley Leh & Luxury Pangong Cottages (5★)'],
                'hub' => 'Leh Kushok Bakula Rimpochee Airport (IXL)',
                'vehicle' => 'Private Innova / Tempo Traveller with Oxygen Cylinder',
                'tips' => ['Rest for at least 24 hours on Day 1 in Leh for high-altitude acclimatisation.', 'Inner Line Permits for Nubra Valley & Pangong Tso are arranged by our team using your Govt ID.', 'Keep cash handy as ATMs and UPI networks can be intermittent beyond Leh.'],
                'activities' => ['Khardung La Top Scenic Photo Stop (17,982 ft)', 'Hunder Sand Dunes Double-Hump Camel Ride', 'Pangong Tso Sunrise & 3 Idiots Point Visit', 'Magnetic Hill, Sangam Confluence & Hall of Fame'],
            ],
            'kerala' => [
                'stays' => ['Standard' => 'Munnar Misty Resort & Deluxe Alleppey Houseboat (3★)', 'Deluxe' => 'Tea County Munnar & Premium Backwater Cruiser (4★)', 'Luxury' => 'SpiceTree Munnar & Kumarakom Lakefront Villa (5★)'],
                'hub' => 'Cochin International Airport / Ernakulam Junction',
                'vehicle' => 'Private AC Sedan / Innova with Experienced Chauffeur',
                'tips' => ['Pack light cottons, comfortable walking shoes, and a light shawl for Munnar evenings.', 'Houseboat AC operates from 9:00 PM to 6:00 AM in standard categories; full-time AC in Luxury.', 'Carry modest attire if visiting historic Kerala temples.'],
                'activities' => ['Private Alleppey Backwater Houseboat Cruise & Sadhya Lunch', 'Munnar Tea Museum & Eravikulam National Park', 'Kathakali Classical Dance & Kalaripayattu Show', 'Athirappilly Waterfall & Spice Garden Walk'],
            ],
            'rajasthan' => [
                'stays' => ['Standard' => 'Jaipur Haveli Stay & Udaipur Heritage Inn (3★)', 'Deluxe' => 'Alsisar Haveli / Zone by The Park / Udaipur Boutique (4★)', 'Luxury' => 'Rambagh Style Heritage Palace & Lakefront Resort (5★)'],
                'hub' => 'Jaipur Airport / Railway Station',
                'vehicle' => 'Private AC Sedan / Innova Crysta across Royal Cities',
                'tips' => ['Carry sunscreen, sunglasses, and breathable cotton wear for daytime fort walks.', 'Book Amber Fort elephant/jeep rides early morning to avoid afternoon sun.', 'Most palaces and museums close by 5:00 PM; plan evening Lake Pichola cruises accordingly.'],
                'activities' => ['Amber Fort Guided Tour & Hawa Mahal Photo Walk', 'Mehrangarh Fort & Jodhpur Blue City Heritage Trail', 'Lake Pichola Sunset Boat Cruise & City Palace', 'Chokhi Dhani / Rajasthani Folk Cultural Dinner'],
            ],
            'himachal-pradesh' => [
                'stays' => ['Standard' => 'Manali Valley Retreat & Kasol Riverside Cottage (3★)', 'Deluxe' => 'Snow Valley Resorts Manali & Boutique Mountain Chalet (4★)', 'Luxury' => 'Span Resort & Spa / Larisa Mountain Luxury (5★)'],
                'hub' => 'Chandigarh / Bhuntar Airport / Volvo Point',
                'vehicle' => 'Private AC Sedan / Ertiga / 4x4 SUV for High Passes',
                'tips' => ['Carry heavy woollens for Atal Tunnel, Sissu, and Spiti high-altitude passes.', 'Rohtang / snow-point access is subject to weather and NGT permit rules.', 'Motion sickness tablets are helpful for winding Himalayan roads.'],
                'activities' => ['Atal Tunnel Drive & Sissu Waterfall Excursion', 'Solang Valley Snow Adventure & Paragliding', 'Kasol Parvati River Walk & Manikaran Sahib', 'Hadimba Devi Temple & Old Manali Cafe Hopping'],
            ],
            'andaman' => [
                'stays' => ['Standard' => 'Port Blair Coral Inn & Havelock Beach Cottage (3★)', 'Deluxe' => 'SeaShell Havelock & Symphony Palms Beach Resort (4★)', 'Luxury' => 'Taj Exotica / SilverSand Seafront Villa (5★)'],
                'hub' => 'Veer Savarkar International Airport, Port Blair (IXZ)',
                'vehicle' => 'Private AC Cab + Makruzz / Nautika High-Speed Catamaran Ferry',
                'tips' => ['Carry valid photo ID for every traveller for ferry check-ins and island permits.', 'Mobile data is limited on Havelock and Neil Islands; Airtel/BSNL work best.', 'Book scuba diving and sea walk slots at least 48 hours ahead during peak season.'],
                'activities' => ['Radhanagar Beach Sunset & Coastal Walk', 'Elephant Beach Snorkeling & Glass-Bottom Boat', 'Cellular Jail Light & Sound Show', 'Neil Island Natural Bridge & Bharatpur Beach'],
            ],
            'uttarakhand' => [
                'stays' => ['Standard' => 'Rishikesh Riverside Camp / Mussoorie Pine Inn (3★)', 'Deluxe' => 'Aloha on the Ganges / JW Style Hill Resort (4★)', 'Luxury' => 'Taj Rishikesh / Savoy Heritage Mussoorie (5★)'],
                'hub' => 'Dehradun Jolly Grant Airport / Haridwar Junction',
                'vehicle' => 'Private AC Dzire / Innova for Garhwal Hills',
                'tips' => ['Carry quick-dry clothing and sturdy footwear for Ganga rafting and hill walks.', 'Carry warm layers for Kedarnath, Badrinath, and Mussoorie evening breezes.', 'Respect local temple dress codes and photography rules during Ganga Aarti.'],
                'activities' => ['16km Ganga White Water Rafting & Cliff Jump', 'Triveni Ghat / Har Ki Pauri Evening Ganga Aarti', 'Kempty Falls, Gun Hill & Camel Back Road Walk', 'Temple Darshan & Himalayan Sunrise Viewpoint'],
            ],
            'sikkim' => [
                'stays' => ['Standard' => 'Gangtok Central Hotel & Lachung Mountain Lodge (3★)', 'Deluxe' => 'Mayfair Style Boutique / Summit Golden Crescent (4★)', 'Luxury' => 'Elgin Nor-Khill Heritage & Luxury Retreat (5★)'],
                'hub' => 'Bagdogra Airport (IXB) / NJP Railway Station',
                'vehicle' => 'Private Innova / Xylo / Bolero (Hill Permit Compliant)',
                'tips' => ['Carry 2 passport photos and original Voter ID/Passport for Nathula & North Sikkim permits.', 'Nathula Pass remains closed on Mondays and Tuesdays.', 'Pack warm thermals and rain gear as North Sikkim weather shifts rapidly.'],
                'activities' => ['Tsomgo Glacial Lake & Baba Harbhajan Mandir', 'Yumthang Valley of Flowers & Hot Springs', 'MG Marg Evening Stroll & Ropeway Cable Ride', 'Rumtek Monastery & Himalayan Viewpoints'],
            ],
            'goa' => [
                'stays' => ['Standard' => 'Calangute Beach Resort / South Goa Boutique Inn (3★)', 'Deluxe' => 'Hard Rock / Novotel Style Resort near Baga (4★)', 'Luxury' => 'W Goa / Taj Fort Aguada Beach Villa (5★)'],
                'hub' => 'Dabolim (GOI) / Mopa (GOX) International Airport',
                'vehicle' => 'Private AC Cab for Airport Transfers, North/South Tours & Dudhsagar',
                'tips' => ['Carry swimwear, flip-flops, and reef-safe sunscreen for beaches and Dudhsagar streams.', 'Dudhsagar jeep safari operates subject to forest department clearance (Oct–May).', 'Keep original driving licence handy if renting two-wheelers for local exploration.'],
                'activities' => ['Dudhsagar Waterfalls 4x4 Jeep Safari', 'Sahakari Spice Plantation Traditional Lunch', 'Old Goa Heritage Churches & Fontainhas Latin Quarter', 'Mandovi River Sunset Cruise & North Goa Beaches'],
            ],
            'meghalaya' => [
                'stays' => ['Standard' => 'Shillong Boutique Stay & Cherrapunji Cottages (3★)', 'Deluxe' => 'Polo Orchid Resort & Vivanta Style Shillong (4★)', 'Luxury' => 'Ri Kynjai Lakefront Resort & Luxury Eco Villas (5★)'],
                'hub' => 'Guwahati Airport (GAU) / Shillong Airport',
                'vehicle' => 'Private AC Swift Dzire / Innova across Khasi & Jaintia Hills',
                'tips' => ['Wear non-slip trekking shoes for Nongriat Double Decker Root Bridge steps (3,500+ steps).', 'Carry a light raincoat or poncho year-round in Cherrapunji and Mawsynram.', 'Dawki Umngot River clarity is best between October and April.'],
                'activities' => ['Nongriat Double Decker Living Root Bridge Trek', 'Dawki Crystal Umngot River Boating & Cliff Jump', 'Nohkalikai Falls, Seven Sisters & Mawsmai Caves', 'Mawlynnong Cleanest Village & Krang Suri Falls'],
            ],
            'varanasi' => [
                'stays' => ['Standard' => 'Ghat-View Heritage Guest House & Ayodhya Inn (3★)', 'Deluxe' => 'Ramada / Clarks Varanasi & Ayodhya Retreat (4★)', 'Luxury' => 'BrijRama Palace Heritage Hotel on Darbhanga Ghat (5★)'],
                'hub' => 'Lal Bahadur Shastri Airport (VNS) / Varanasi Junction',
                'vehicle' => 'Private AC Sedan / Innova + Sunrise Boat & E-Rickshaw Transfers',
                'tips' => ['Dress modestly for Kashi Vishwanath Corridor and Ayodhya Ram Mandir darshan.', 'Mobile phones/cameras are restricted inside sanctum zones; use temple lockers.', 'Book sunrise boat rides early so you reach Assi Ghat by 5:30 AM.'],
                'activities' => ['Sunrise Subah-e-Banaras Boat Ride Across 84 Ghats', 'VIP Dashashwamedh Ghat Evening Ganga Aarti', 'Kashi Vishwanath Corridor & Sarnath Stupa Tour', 'Ayodhya Ram Janmabhoomi & Sarayu Ghat Aarti'],
            ],
            'jim-corbett' => [
                'stays' => ['Standard' => 'Kosi River Jungle Lodge & Nainital Lake Inn (3★)', 'Deluxe' => 'Corbett River Creek / Sterling Nainital (4★)', 'Luxury' => 'Taj Corbett Resort & Spa / Manu Maharani (5★)'],
                'hub' => 'Delhi / Kathgodam Railway Station / Pantnagar',
                'vehicle' => 'Private AC Cab + Official 4x4 Open Gypsy Safari with Guide',
                'tips' => ['Submit exact Govt ID details at booking time for Corbett Safari zone permits.', 'Wear neutral earthy colours (olive, beige, brown) during jungle drives.', 'Morning safaris start around 6:00 AM—carry a light fleece in winter months.'],
                'activities' => ['Bijrani / Jhirna Zone Morning 4x4 Gypsy Safari', 'Garjiya Devi Temple & Kosi River Nature Walk', 'Naini Lake Boating & Snow View Ropeway', 'Bhimtal & Naukuchiatal Scenic Lake Tour'],
            ],
        ];

        $reviewCities = ['Mumbai', 'Delhi NCR', 'Bengaluru', 'Chennai', 'Pune', 'Hyderabad', 'Ahmedabad', 'Kolkata'];

        $seededPackages = [];
        foreach ($packageData as $idx => $data) {
            $destination = Destination::where('slug', $data['destination'])->first();
            $category = Category::where('slug', $data['category'])->first();
            $profile = $destinationProfiles[$data['destination']] ?? $destinationProfiles['kashmir'];
            $destName = $destination?->name ?? 'India';
            $routeParts = array_values(array_filter(array_map('trim', explode('•', $data['location']))));

            $durationOptions = [
                ['days' => $data['duration'], 'label' => "{$data['duration']} Days / " . max(1, $data['duration'] - 1) . ' Nights', 'price' => $data['price'], 'image' => $data['image'], 'available' => true],
                ['days' => $data['duration'] + 1, 'label' => ($data['duration'] + 1) . " Days / {$data['duration']} Nights", 'price' => (int) round($data['price'] * 1.15), 'image' => $galleryPools['destination'][1], 'available' => false],
                ['days' => $data['duration'] + 2, 'label' => ($data['duration'] + 2) . ' Days / ' . ($data['duration'] + 1) . ' Nights', 'price' => (int) round($data['price'] * 1.28), 'image' => $galleryPools['activities'][0], 'available' => false],
                ['days' => max(3, $data['duration'] - 1), 'label' => max(3, $data['duration'] - 1) . ' Days / ' . max(2, $data['duration'] - 2) . ' Nights', 'price' => (int) round($data['price'] * 0.88), 'image' => $galleryPools['stay'][0], 'available' => false],
            ];

            $stayOptions = [
                [
                    'name' => 'Standard',
                    'badge' => 'Value Pick',
                    'description' => $profile['stays']['Standard'],
                    'multiplier' => 1.0,
                    'amenities' => ['AC / Heated Rooms', 'Daily Breakfast', 'Free Wi-Fi'],
                    'image' => $galleryPools['stay'][0],
                ],
                [
                    'name' => 'Deluxe',
                    'badge' => 'Most Popular',
                    'description' => $profile['stays']['Deluxe'],
                    'multiplier' => 1.18,
                    'amenities' => ['4★ Boutique Stay', 'Breakfast & Select Dinners', 'Early Check-in Priority'],
                    'image' => $galleryPools['stay'][1],
                ],
                [
                    'name' => 'Luxury',
                    'badge' => '5★ Signature',
                    'description' => $profile['stays']['Luxury'],
                    'multiplier' => 1.32,
                    'amenities' => ['5★ Resort / Heritage Palace', 'All Breakfasts & Dinners', 'Private Innova Crysta Upgrade'],
                    'image' => $galleryPools['stay'][2],
                ],
            ];

            $inclusions = [
                "Accommodation on double/twin sharing in {$destName} as per selected stay category",
                'Daily wholesome breakfast & select curated dinners at hotel/camp',
                "Private AC vehicle ({$profile['vehicle']}) for all airport/station transfers & sightseeing",
                ...array_map(fn ($h) => "Included highlight experience: {$h}", $data['highlights']),
                'All toll taxes, parking charges, driver allowance, state permits & green tax',
                '24/7 dedicated TodayCabs India trip captain & WhatsApp concierge support',
            ];

            $exclusions = [
                'Domestic airfare or train tickets to/from ' . ($routeParts[0] ?? $destName),
                '5% GST & applicable payment gateway charges (shown transparently at checkout)',
                'Personal expenses such as laundry, telephone, tips, minibar, or room heater charges',
                'Optional adventure activities, pony rides, or monument/camera entry tickets not mentioned',
                'Expenses arising due to landslides, roadblocks, weather delays, or political disturbances',
            ];

            $transfersInfo = [
                'summary' => "Seamless door-to-door private transfers from {$profile['hub']} across " . implode(' → ', $routeParts) . '.',
                'pickup' => $profile['hub'],
                'drop' => $profile['hub'],
                'vehicle' => $profile['vehicle'],
                'notes' => [
                    'Chauffeur details and live cab tracking shared 12 hours before arrival.',
                    'Private vehicle stays dedicated for all itinerary sightseeing stops.',
                    'AC is switched off during steep mountain climbs for passenger safety and engine efficiency.',
                ],
            ];

            $policies = [
                'confirmation' => [
                    'Instant booking acknowledgement via email & WhatsApp upon checkout.',
                    'Final hotel vouchers & cab captain details are confirmed within 24 hours of booking.',
                    'In case a listed hotel is sold out on peak Indian holiday dates, an equivalent or higher category stay is provided.',
                ],
                'cancellation' => [
                    '30 days or more prior to travel date: 85% refund (15% administrative fee).',
                    '15 to 29 days prior to travel date: 50% of total package cost charged as cancellation fee.',
                    '0 to 14 days prior to travel date or no-show: 100% cancellation charge applies.',
                ],
                'refund' => [
                    'Eligible refunds are processed to the original UPI, card, or bank account within 7–10 working days.',
                    'Unused services, missed sightseeing, or voluntary early checkouts are non-refundable.',
                ],
                'payment' => [
                    'Reserve your India holiday with UPI, Credit/Debit Card, NetBanking, or Pay-at-Confirmation.',
                    'Use promo codes INDIA10 (10% off) or FESTIVE15 (15% off above ₹25,000) during checkout.',
                    '100% of total tour cost is payable prior to trip start date for peak-season departure locks.',
                ],
            ];

            $tourismInfo = "{$destName} is one of India's most sought-after holiday circuits, famous for " . strtolower($destination?->overview ?? 'its landscapes and culture') . " The best time to visit {$destName} is {$destination?->best_time}. With TodayCabs India Tours, travellers enjoy verified local properties, transparent ₹ INR pricing, flexible customisation, and reliable private cabs across " . implode(', ', $routeParts) . '.';

            $package = TravelPackage::updateOrCreate(
                ['slug' => $data['slug']],
                [
                    'destination_id' => $destination?->id,
                    'category_id' => $category?->id,
                    'title' => $data['title'],
                    'location' => $data['location'],
                    'duration_days' => $data['duration'],
                    'price' => $data['price'],
                    'old_price' => $data['old'],
                    'rating' => $data['rating'],
                    'review_count' => $data['reviews'],
                    'badge' => $data['badge'],
                    'cover_image' => $data['image'],
                    'overview' => "Experience the finest of {$destName} with handpicked boutique stays, verified local captains, private cab transfers and seamless sightseeing across " . implode(', ', $routeParts) . '.',
                    'highlights' => $data['highlights'],
                    'inclusions' => $inclusions,
                    'exclusions' => $exclusions,
                    'duration_options' => $durationOptions,
                    'stay_options' => $stayOptions,
                    'transfers_info' => $transfersInfo,
                    'know_before_you_go' => $profile['tips'],
                    'policies' => $policies,
                    'tourism_info' => $tourismInfo,
                    'is_featured' => $idx < 8,
                    'is_active' => true,
                ]
            );
            $seededPackages[] = $package;

            Itinerary::where('package_id', $package->id)->delete();
            for ($day = 1; $day <= $data['duration']; $day++) {
                $stopName = $routeParts[min($day - 1, max(0, count($routeParts) - 1))] ?? $destName;
                $nextStop = $routeParts[min($day, max(0, count($routeParts) - 1))] ?? $stopName;
                $isFirst = $day === 1;
                $isLast = $day === $data['duration'];
                $actIdx = ($day - 1) % count($profile['activities']);
                $dayActivityTitle = $profile['activities'][$actIdx];
                $secondActivity = $profile['activities'][($actIdx + 1) % count($profile['activities'])];

                $dayTitle = $isFirst
                    ? "Arrival in {$stopName} | Transfer & Day at Leisure"
                    : ($isLast
                        ? "Breakfast, Local Market Shopping & Departure from {$stopName}"
                        : "{$stopName} Sightseeing: {$dayActivityTitle}");

                $dayDesc = $isFirst
                    ? "Welcome to {$destName}! Our verified TodayCabs chauffeur receives you at {$profile['hub']} and transfers you comfortably to your hotel in {$stopName}. Check in, freshen up, and enjoy a relaxed evening exploring nearby markets or local cafes at leisure."
                    : ($isLast
                        ? "Wake up to a fresh breakfast at your stay. Depending on your flight or train schedule, pick up local souvenirs before our private cab drops you smoothly at {$profile['hub']} with unforgettable memories of {$destName}."
                        : "After breakfast, set out in your private AC cab for a curated day in {$stopName}. Visit signature attractions including {$dayActivityTitle}, stop at scenic viewpoints for photographs, and return by evening for dinner and rest.");

                $transferSummary = $isFirst
                    ? "Private AC Pickup: {$profile['hub']} → {$stopName} Hotel"
                    : ($isLast
                        ? "Private AC Drop: {$stopName} Hotel → {$profile['hub']}"
                        : "Private AC Cab: {$stopName} Sightseeing" . ($nextStop !== $stopName ? " & Drive to {$nextStop}" : ' Circuit'));

                $dayActivities = $isFirst
                    ? [
                        ['title' => "Evening Leisure Walk in {$stopName}", 'duration' => '2 hrs', 'tag' => 'Included', 'image' => $data['image']],
                    ]
                    : ($isLast
                        ? [
                            ['title' => "Local Souvenir & Handicraft Market Stop", 'duration' => '1.5 hrs', 'tag' => 'Included', 'image' => $galleryPools['destination'][1]],
                        ]
                        : [
                            ['title' => $dayActivityTitle, 'duration' => '3–4 hrs', 'tag' => 'Included', 'image' => $galleryPools['activities'][$day % 3]],
                            ['title' => $secondActivity, 'duration' => '2 hrs', 'tag' => 'Recommended', 'image' => $galleryPools['destination'][($day + 1) % 4]],
                        ]);

                Itinerary::create([
                    'package_id' => $package->id,
                    'day_number' => $day,
                    'title' => $dayTitle,
                    'description' => $dayDesc,
                    'transfer_summary' => $transferSummary,
                    'stay_name' => $isLast ? null : $profile['stays']['Deluxe'],
                    'stay_rating' => $isLast ? null : '4.5/5',
                    'stay_checkin' => $isLast ? null : '1:00 PM',
                    'stay_checkout' => $isLast ? '11:00 AM' : '11:00 AM',
                    'meals' => [
                        'breakfast' => !$isFirst,
                        'lunch' => false,
                        'dinner' => !$isLast,
                    ],
                    'activities' => $dayActivities,
                    'is_leisure' => $isFirst,
                ]);
            }

            PackageImage::where('package_id', $package->id)->delete();
            PackageImage::create(['package_id' => $package->id, 'image' => $data['image'], 'caption' => "{$destName} Highlights", 'category' => 'destination', 'sort_order' => 1]);
            $sort = 2;
            foreach ($galleryPools as $imgCat => $urls) {
                foreach ($urls as $u) {
                    if ($u !== $data['image']) {
                        PackageImage::create([
                            'package_id' => $package->id,
                            'image' => $u,
                            'caption' => ucfirst($imgCat) . " — {$destName}",
                            'category' => $imgCat,
                            'sort_order' => $sort++,
                        ]);
                    }
                }
            }

            DB::table('departure_dates')->where('package_id', $package->id)->delete();
            foreach ([7, 14, 21, 30] as $offsetDays) {
                DB::table('departure_dates')->insert([
                    'package_id' => $package->id,
                    'departure_date' => now()->addDays($offsetDays)->toDateString(),
                    'total_seats' => 20,
                    'available_seats' => 14,
                    'price' => $data['price'],
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        // Seed 12 authentic Indian Activities
        $activitiesData = [
            ['name' => 'Bir Billing Tandem Paragliding Flight', 'slug' => 'bir-billing-paragliding', 'destination' => 'himachal-pradesh', 'price' => 2999, 'image' => 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85', 'description' => 'Soar over the Dhauladhar valley from Asia’s highest paragliding takeoff site with certified pilots and GoPro footage.'],
            ['name' => 'Rishikesh 16km Ganga White Water Rafting', 'slug' => 'rishikesh-ganga-rafting', 'destination' => 'uttarakhand', 'price' => 1499, 'image' => 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=85', 'description' => 'Conquer thrilling Grade III+ rapids from Shivpuri to Laxman Jhula including cliff jumping and body surfing.'],
            ['name' => 'Havelock Shore Scuba Diving Experience', 'slug' => 'havelock-scuba-diving', 'destination' => 'andaman', 'price' => 3999, 'image' => 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=900&q=85', 'description' => 'PADI-certified beginner dive amidst vibrant Andaman coral gardens with underwater photos and videos included.'],
            ['name' => 'Gulmarg Gondola Cable Car & Snow Walk', 'slug' => 'gulmarg-gondola-snow-pass', 'destination' => 'kashmir', 'price' => 2499, 'image' => 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=900&q=85', 'description' => 'Ride one of the world’s highest cable cars up to Apharwat Peak for panoramic Kashmir snow views.'],
            ['name' => 'Dal Lake Sunset Shikara & Floating Market', 'slug' => 'dal-lake-shikara-ride', 'destination' => 'kashmir', 'price' => 1199, 'image' => 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=85', 'description' => 'Two-hour private shikara cruise past lotus gardens, Char Chinar and Kashmiri kehwa tea stops.'],
            ['name' => 'Nubra Valley Double-Hump Camel & ATV Ride', 'slug' => 'nubra-valley-camel-atv', 'destination' => 'ladakh', 'price' => 1899, 'image' => 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85', 'description' => 'Experience cold desert dunes at Hunder with Bactrian camels and thrilling quad bike trails.'],
            ['name' => 'Alleppey Private Day Houseboat Cruise', 'slug' => 'alleppey-day-houseboat', 'destination' => 'kerala', 'price' => 6499, 'image' => 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85', 'description' => 'Glide through tranquil palm-fringed canals with traditional Kerala sadhya lunch cooked freshly onboard.'],
            ['name' => 'Jaipur Sunrise Hot Air Balloon Safari', 'slug' => 'jaipur-hot-air-balloon', 'destination' => 'rajasthan', 'price' => 11999, 'image' => 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=85', 'description' => 'Float serenely above Amber Fort, Aravalli ridges and Pink City villages at golden hour.'],
            ['name' => 'Jaisalmer Dune Bashing & Sunset Camel Safari', 'slug' => 'jaisalmer-dune-bashing', 'destination' => 'rajasthan', 'price' => 2199, 'image' => 'https://images.unsplash.com/photo-1599661046827-9e474a0a4f6b?auto=format&fit=crop&w=900&q=85', 'description' => 'Thar Desert 4x4 jeep thrills, camel ride on Sam Sand Dunes and Rajasthani folk evening with dinner.'],
            ['name' => 'Dudhsagar Falls Jeep Safari & Spice Tour', 'slug' => 'dudhsagar-falls-safari', 'destination' => 'goa', 'price' => 2499, 'image' => 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85', 'description' => 'Cross Bhagwan Mahaveer Sanctuary streams by 4x4 jeep to India’s tallest four-tiered waterfall.'],
            ['name' => 'Dawki Crystal River Kayaking & Cliff Jump', 'slug' => 'dawki-river-kayaking', 'destination' => 'meghalaya', 'price' => 1799, 'image' => 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85', 'description' => 'Paddle across the glass-like waters of Umngot River in Shnongpdeng surrounded by Khasi hills.'],
            ['name' => 'Jim Corbett Morning Gypsy Tiger Safari', 'slug' => 'corbett-gypsy-safari', 'destination' => 'jim-corbett', 'price' => 4499, 'image' => 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=900&q=85', 'description' => 'Guided 4x4 open-gypsy wildlife drive across Bijrani or Jhirna zones with naturalist tracker.'],
        ];
        foreach ($activitiesData as $act) {
            $dest = Destination::where('slug', $act['destination'])->first();
            Activity::updateOrCreate(
                ['slug' => $act['slug']],
                [
                    'name' => $act['name'],
                    'destination_id' => $dest?->id,
                    'price' => $act['price'],
                    'image' => $act['image'],
                    'description' => $act['description'],
                    'is_active' => true,
                ]
            );
        }

        // Seed Published Reviews across all Indian packages
        $sampleReviewsPool = [
            ['Ananya Verma', 5.0, 'Unforgettable trip! Everything from airport pickup to our handpicked stays and local sightseeing was arranged seamlessly.'],
            ['Rohan Deshmukh', 4.9, 'Our TodayCabs driver was punctual, courteous and knew every scenic viewpoint along the route.'],
            ['Sneha & Arjun', 4.8, 'Smooth hotel check-ins, clean private cab and super responsive India trip captain support throughout.'],
            ['Karan Malhotra', 5.0, 'Booked the Deluxe upgrade and the boutique stays exceeded expectations. Worth every rupee!'],
            ['Meera Nair', 4.7, 'Great itinerary pacing—plenty of time to soak in local culture and food without feeling rushed.'],
            ['Siddharth Joshi', 4.9, 'Best India holiday booking experience. Transparent INR pricing and zero hidden charges.'],
            ['Pooja Kulkarni', 4.8, 'Travelled with parents and kids; every transfer, meal and sightseeing stop was super comfortable.'],
        ];
        foreach ($seededPackages as $pIdx => $seededPkg) {
            Review::where('package_id', $seededPkg->id)->delete();
            foreach ($sampleReviewsPool as $rIdx => [$rName, $rRating, $rComment]) {
                $city = $reviewCities[($pIdx + $rIdx) % count($reviewCities)];
                Review::create([
                    'package_id' => $seededPkg->id,
                    'user_id' => $customer->id,
                    'name' => $rName,
                    'rating' => $rRating,
                    'comment' => "{$rComment} ({$seededPkg->title})",
                    'travelled_from' => $city,
                    'is_published' => true,
                    'is_popular' => $rIdx < 3,
                ]);
            }
        }

        // Seed 8 India Travel Guide Blogs
        $blogsData = [
            ['title' => 'Complete Kashmir Travel Guide: Seasons, Places & Permits', 'slug' => 'complete-kashmir-travel-guide', 'excerpt' => 'Plan the ideal Kashmir trip across Srinagar, Gulmarg, Pahalgam and Sonamarg with month-by-month weather tips.', 'cover_image' => 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=900&q=85'],
            ['title' => 'Ladakh Road Trip Checklist: Routes, Acclimatisation & Inner Line Permits', 'slug' => 'ladakh-road-trip-checklist', 'excerpt' => 'Everything you need before driving over Khardung La and Chang La to Nubra Valley and Pangong Lake.', 'cover_image' => 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85'],
            ['title' => 'Kerala Backwaters vs Hill Stations: Crafting a 5-Day Itinerary', 'slug' => 'kerala-backwaters-hill-stations-guide', 'excerpt' => 'Combine misty Munnar tea gardens with an Alleppey houseboat overnight stay for the quintessential Kerala holiday.', 'cover_image' => 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85'],
            ['title' => 'Top 10 Heritage Forts & Palaces to Visit in Rajasthan', 'slug' => 'top-heritage-forts-rajasthan', 'excerpt' => 'From Amber Fort in Jaipur to Mehrangarh in Jodhpur and City Palace in Udaipur, explore royal Rajasthan.', 'cover_image' => 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=85'],
            ['title' => 'Andaman Scuba & Island Hopping: Havelock vs Neil Island', 'slug' => 'andaman-havelock-vs-neil-island', 'excerpt' => 'Compare beaches, ferry timings, water sports and family resorts across the Andaman archipelago.', 'cover_image' => 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=900&q=85'],
            ['title' => 'Spiti Valley Month-by-Month Guide for First-Time Explorers', 'slug' => 'spiti-valley-month-by-month-guide', 'excerpt' => 'Choose between Shimla-Kinnaur and Manali-Rohtang circuits for monasteries, high-altitude villages and Chandratal.', 'cover_image' => 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85'],
            ['title' => 'Meghalaya Monsoon & Winter Waterfalls Trail', 'slug' => 'meghalaya-waterfalls-living-root-bridges', 'excerpt' => 'Discover Cherrapunji, Nongriat Double Decker Bridge and crystal-clear Dawki boating in North-East India.', 'cover_image' => 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85'],
            ['title' => 'Weekend Getaways from Delhi NCR Under ₹15,000', 'slug' => 'weekend-getaways-delhi-ncr', 'excerpt' => 'Quick 3-day escapes to Rishikesh, Jim Corbett, Jaipur, Mussoorie and Jaisalmer curated for long weekends.', 'cover_image' => 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=85'],
        ];
        foreach ($blogsData as $idx => $blog) {
            Blog::updateOrCreate(
                ['slug' => $blog['slug']],
                [
                    'title' => $blog['title'],
                    'excerpt' => $blog['excerpt'],
                    'content' => $blog['excerpt'] . "\n\nIndia offers unmatched diversity for travellers seeking mountain passes, heritage architecture, serene backwaters, coral islands and wildlife safaris. With TodayCabs, every itinerary is designed around realistic driving hours, verified stays, transparent pricing in INR, and dedicated local trip captains.\n\nPro tip: Book 3–4 weeks ahead for peak festive and summer seasons to lock in the best boutique properties and Gondola or ferry slots.",
                    'cover_image' => $blog['cover_image'],
                    'status' => 'published',
                    'published_at' => now()->subDays($idx * 2),
                    'region' => 'India',
                ]
            );
        }

        // Seed Active Coupons
        $coupons = [
            ['code' => 'INDIA10', 'discount_type' => 'percentage', 'discount_value' => 10, 'minimum_amount' => 10000, 'usage_limit' => 500],
            ['code' => 'WELCOME500', 'discount_type' => 'fixed', 'discount_value' => 500, 'minimum_amount' => 5000, 'usage_limit' => 1000],
            ['code' => 'FESTIVE15', 'discount_type' => 'percentage', 'discount_value' => 15, 'minimum_amount' => 25000, 'usage_limit' => 250],
            ['code' => 'HONEYMOON2000', 'discount_type' => 'fixed', 'discount_value' => 2000, 'minimum_amount' => 30000, 'usage_limit' => 200],
        ];
        foreach ($coupons as $c) {
            Coupon::updateOrCreate(['code' => $c['code']], [...$c, 'is_active' => true, 'starts_at' => now()->subDays(5), 'expires_at' => now()->addMonths(6)]);
        }

        Faq::query()->delete();
        foreach ([
            ['Can I customise an India holiday package?', 'Yes. Every India package can be customised based on travel dates, hotel category, cab type, activities and budget.', 'general', 1],
            ['Do you offer international packages?', 'No. TodayCabs specializes exclusively in curated domestic India holidays, activities, road trips and pilgrimage circuits.', 'general', 2],
            ['How do I apply a coupon code during booking?', 'Enter codes like INDIA10 or WELCOME500 at the Review step of checkout to see an instant discount on your fare.', 'general', 3],
            ['Are flights or train tickets included?', 'Packages cover hotels, private cab transfers, breakfast and sightseeing. Flight or rail assistance is available on request.', 'general', 4],
            ['How do I request a callback or cancel a booking?', 'Click Request Callback anytime or manage your active bookings directly from your My Bookings dashboard.', 'general', 5],
        ] as $faq) {
            Faq::create(['question' => $faq[0], 'answer' => $faq[1], 'section' => $faq[2], 'sort_order' => $faq[3], 'is_active' => true]);
        }

        Testimonial::updateOrCreate(['name' => 'Priya Sharma'], ['trip' => 'Kashmir Valley Retreat', 'text' => 'Our Kashmir trip was beautifully planned, from the Dal Lake houseboat to Gulmarg Gondola tickets and local cab support.', 'is_active' => true, 'region' => 'India']);
        Testimonial::updateOrCreate(['name' => 'Rahul Mehta'], ['trip' => 'Kerala Family Escape', 'text' => 'The Alleppey houseboat, Munnar resort and punctual cab driver made our Kerala family holiday smooth and memorable.', 'is_active' => true, 'region' => 'India']);
        Testimonial::updateOrCreate(['name' => 'Neha Kapoor'], ['trip' => 'Rajasthan Heritage Trail', 'text' => 'We loved exploring Jaipur, Jodhpur and Udaipur. Every fort visit and sunset boat cruise felt thoughtfully organised.', 'is_active' => true, 'region' => 'India']);

        Banner::updateOrCreate(['title' => 'Festive India Escapes'], ['image' => 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1200&q=85', 'link' => '/deals', 'sort_order' => 1, 'is_active' => true]);
        Banner::updateOrCreate(['title' => 'Himalayan Group Expeditions'], ['image' => 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85', 'link' => '/group-tours', 'sort_order' => 2, 'is_active' => true]);

        // Ensure sample customer booking exists for testing My Bookings
        if (Booking::count() === 0 && !empty($seededPackages[0])) {
            Booking::create([
                'booking_reference' => 'TDC26120900001',
                'user_id' => $customer->id,
                'package_id' => $seededPackages[0]->id,
                'customer_name' => $customer->name,
                'customer_email' => $customer->email,
                'customer_phone' => $customer->phone,
                'travel_date' => now()->addDays(15)->toDateString(),
                'adults' => 2,
                'children' => 0,
                'variant' => 'Standard',
                'subtotal' => 49998,
                'tax' => 2499.90,
                'discount' => 0,
                'total' => 52497.90,
                'status' => 'confirmed',
                'payment_status' => 'pending_collection',
            ]);
        }

        if (Enquiry::count() === 0) {
            Enquiry::create(['name' => 'Amit Verma', 'phone' => '+91 98111 22334', 'email' => 'amit@example.com', 'travellers' => '4', 'destination' => 'Kashmir', 'mode' => 'enquiry', 'type' => 'Custom Holiday', 'status' => 'new']);
            Enquiry::create(['name' => 'Sana Khan', 'phone' => '+91 98222 33445', 'email' => 'sana@example.com', 'travellers' => '2', 'destination' => 'Kerala', 'mode' => 'enquiry', 'type' => 'Honeymoon', 'status' => 'new']);
        }
    }
}

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private function pageContent(): array
    {
        return [
            'about-us' => [
                'legacy' => 'From Himalayan road expeditions to Kerala houseboats, beach escapes and heritage circuits, every journey is crafted with verified stays and reliable local support.',
                'managed' => implode("\n", [
                    'Our story|From Himalayan road expeditions to Kerala houseboats, beach escapes and heritage circuits, every journey is crafted with verified stays and reliable local support.',
                    'Journeys built around India|TodayCabs focuses on domestic travel across India. Explore mountain routes in Kashmir and Ladakh, quiet backwaters in Kerala, beaches in Goa and Andaman, or heritage stays in Rajasthan. Each destination offers a different way to spend your time, from slow scenic days to a packed itinerary.',
                    'The details, in one place|A good holiday takes more than choosing a destination. We bring together curated stays, local activities and cab transfers, with clear trip details to make planning easier. Review the options for your trip and get in touch if you need help deciding what fits.',
                    'Plans that fit your pace|Start with a ready-made package or talk to our team about your dates and interests. Find a relaxed break, an active escape or a route that lets you discover somewhere new. Shape the days around what matters most to you, whether that is nature, culture or time to unwind.',
                    'Experiences beyond the usual route|Add local activities and experiences to make a destination your own. Try something adventurous, explore regional food and culture, or leave room in the itinerary for an unhurried day.',
                ]),
            ],
            'contact-us' => [
                'legacy' => 'Talk to our India travel specialists',
                'managed' => implode("\n", [
                    'hero_note_title|Local help for your India trip',
                    'hero_note_text|Packages, activities and travel planning - handled by our team.',
                    'support_kicker|TRAVEL SUPPORT',
                    'support_heading|Talk to our India travel specialists',
                    'support_intro|Share your plans or questions and we will help you find the right next step.',
                    'form_kicker|PLAN WITH US',
                    'form_heading|Tell us about your trip',
                    'form_description|Leave your details and our team will get back to you.',
                    'form_privacy|Your details are used only to respond to this enquiry.',
                ]),
            ],
            'cancellation-policy' => [
                'legacy' => 'Cancellations 30+ days before departure receive up to 90% refund. Later cancellations follow supplier hotel and cab policies.',
                'managed' => implode("\n", [
                    'Cancellation window|Cancellations 30+ days before departure receive up to 90% refund. Later cancellations follow supplier hotel and cab policies.',
                    'Guidance: Review your booking details|Start with the terms shown for your package. Hotel, cab and other supplier services may each have conditions that apply to your trip.',
                    'Guidance: Tell us what needs to change|Contact the travel team with your booking details and explain whether you want to cancel or request different travel dates.',
                    'Guidance: Confirm options before making new plans|Available options depend on the terms and availability for the services in your package. Ask our team to clarify what applies to your booking.',
                ]),
            ],
            'privacy-policy' => [
                'legacy' => 'Your details are never sold to third parties.',
                'managed' => implode("\n", [
                    'Details you may share|When you contact us or enquire about a trip, you may provide your name, phone number, email address, destination, travel dates, traveller count, preferences and the message you send. If you proceed with a booking, additional traveller or trip details may be needed to arrange the services you choose. Please share only information relevant to your enquiry or travel plans.',
                    'How we use your information|We use the details you provide to answer questions, understand your travel requirements, discuss suitable trip options and help coordinate requested arrangements. Contact and booking information also helps our team respond to trip-related questions and support requests.',
                    'Sharing for travel arrangements|Some trips involve hotels, cab operators, activity providers or other travel suppliers. Where needed to coordinate a service you request, relevant trip or traveller details may be shared with that provider. TodayCabs does not sell your personal details.',
                    'Enquiries and trip-related messages|When you send an enquiry through the website, we use the contact details and message you provide to respond and discuss your travel plans. We may also use those details to communicate information related to an enquiry, booking or support request.',
                    'Travel updates and emails|If you choose to subscribe to TodayCabs travel updates, the email address you provide is used for those communications, such as travel inspiration and offers. For questions about an update or to ask us to stop sending these emails, contact our team.',
                    'Keeping your details accurate|Please check that the contact and traveller information you submit is correct, especially when it is used for a trip arrangement. If something changes or you notice an error, get in touch so our team can review the details connected to your enquiry or booking.',
                    'Questions or requests about your information|If you want to ask how information you shared is being used, or need help correcting details related to an enquiry or trip, contact us by phone or email using the details on this page. Include enough context for our team to identify the relevant request.',
                ]),
            ],
            'terms-and-conditions' => [
                'legacy' => 'Final hotel check-in and mountain routes follow supplier and local advisory policies.',
                'managed' => implode("\n", [
                    'Using TodayCabs|TodayCabs helps travellers explore domestic trip packages, activities and travel services across India. Information on this website is provided to help you compare options; review the details for your selected trip before making a booking or sending a request.',
                    'Package details and inclusions|Itineraries, inclusions, exclusions, travel dates and service details can differ between packages. Check the relevant package information and any trip-specific notes so you understand what is included and what you may need to arrange separately.',
                    'Prices and booking details|Packages are priced in Indian Rupees (INR). The amount and availability may depend on the dates and options you select. Review the final trip details and price shared for your request before confirming your plans.',
                    'Travel suppliers and service conditions|A trip may include services provided by hotels, cab operators, activity providers or other local suppliers. Their operating conditions may apply to the service they provide; check the relevant booking or supplier details for requirements that apply to your trip.',
                    'Traveller information and local requirements|Please provide accurate traveller and contact details when you make a request or booking. Travellers are responsible for following applicable local instructions and carrying any identification or permits required for their route or activity.',
                    'Timings, weather and local advisories|Hotel check-in and check-out commonly follow the timings stated by the property; many stays use 1:00 PM check-in and 11:00 AM check-out. Mountain routes and some activities may be affected by weather or local administration advisories, which can change access or schedules.',
                    'Changes and cancellations|Change and cancellation options depend on the terms provided for your package and the relevant supplier conditions. Read the trip-specific details and our Cancellation & Rescheduling Policy, and contact the travel team if you need help before changing your plans.',
                ]),
            ],
        ];
    }

    public function up(): void
    {
        foreach ($this->pageContent() as $slug => $content) {
            DB::table('content_pages')
                ->where('slug', $slug)
                ->where('content', $content['legacy'])
                ->update(['content' => $content['managed'], 'updated_at' => now()]);
        }
    }

    public function down(): void
    {
        foreach ($this->pageContent() as $slug => $content) {
            DB::table('content_pages')
                ->where('slug', $slug)
                ->where('content', $content['managed'])
                ->update(['content' => $content['legacy'], 'updated_at' => now()]);
        }
    }
};

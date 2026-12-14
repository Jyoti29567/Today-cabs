<?php

namespace App\Http\Controllers;

use App\Models\{NewsletterSubscriber, Review, TravelPackage};
use Illuminate\Http\Request;

class ContentController extends Controller
{
    public function review(Request $request)
    {
        $data = $request->validate([
            'package_id' => ['required', 'exists:packages,id'],
            'name' => ['required', 'string', 'max:100'],
            'rating' => ['required', 'numeric', 'min:1', 'max:5'],
            'comment' => ['required', 'string', 'max:2000'],
            'travelled_from' => ['nullable', 'string', 'max:80'],
        ]);

        $user = $request->user('sanctum');
        $review = Review::create([
            ...$data,
            'travelled_from' => $data['travelled_from'] ?? 'India',
            'user_id' => $user?->id,
            'is_published' => true,
        ]);

        $package = TravelPackage::find($data['package_id']);
        if ($package) {
            $package->increment('review_count');
        }

        return response()->json(['success' => true, 'data' => $review], 201);
    }

    public function newsletter(Request $request)
    {
        $data = $request->validate(['email' => ['required', 'email', 'max:150']]);
        $subscriber = NewsletterSubscriber::updateOrCreate(
            ['email' => strtolower(trim($data['email']))],
            ['is_active' => true]
        );

        return response()->json(['success' => true, 'data' => $subscriber, 'message' => 'Subscribed successfully!'], 201);
    }
}

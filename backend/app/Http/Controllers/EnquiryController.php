<?php

namespace App\Http\Controllers;

use App\Models\Enquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EnquiryController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:150'],
            'travellers' => ['nullable', 'string', 'max:20'],
            'travel_date' => ['nullable', 'date', 'after_or_equal:today'],
            'destination' => ['nullable', 'string', 'max:150'],
            'message' => ['nullable', 'string', 'max:2000'],
            'mode' => ['required', 'in:enquiry,callback'],
            'type' => ['nullable','string','max:50'],
        ]);

        $enquiry = Enquiry::create([
            ...$validated,
            'status' => 'new',
        ]);

        return response()->json([
            'success' => true,
            'id' => $enquiry->id,
            'message' => 'Your request has been received.',
        ], 201);
    }
}

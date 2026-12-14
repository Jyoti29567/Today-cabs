<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\CmsController;
use App\Http\Controllers\ContentController;
use App\Http\Controllers\EnquiryController;
use App\Http\Controllers\PublicTravelController;
use Illuminate\Support\Facades\Route;

Route::post('/enquiries', [EnquiryController::class, 'store']);
Route::post('/newsletter', [ContentController::class, 'newsletter']);
Route::post('/reviews', [ContentController::class, 'review']);

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::get('/destinations', [PublicTravelController::class, 'destinations']);
Route::get('/destinations/{slug}', [PublicTravelController::class, 'destination']);
Route::get('/categories', [PublicTravelController::class, 'categories']);
Route::get('/packages', [PublicTravelController::class, 'packages']);
Route::get('/packages/{slug}', [PublicTravelController::class, 'package']);
Route::get('/packages/{slug}/reviews', [PublicTravelController::class, 'packageReviews']);
Route::get('/activities', [PublicTravelController::class, 'activities']);
Route::get('/activities/{slug}', [PublicTravelController::class, 'activity']);
Route::get('/blogs', [PublicTravelController::class, 'blogs']);
Route::get('/blogs/{slug}', [PublicTravelController::class, 'blog']);
Route::get('/faqs', [PublicTravelController::class, 'faqs']);
Route::get('/testimonials', [PublicTravelController::class, 'testimonials']);
Route::get('/banners', [PublicTravelController::class, 'banners']);
Route::get('/settings', [PublicTravelController::class, 'settings']);
Route::get('/cms', [CmsController::class, 'public']);
Route::get('/cms/pages/{slug}', [CmsController::class, 'page']);
Route::post('/coupons/validate', [BookingController::class, 'validateCoupon']);
Route::post('/bookings', [BookingController::class, 'store']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/me', [AuthController::class, 'updateProfile']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/my-bookings', [BookingController::class, 'mine']);
    Route::get('/my-bookings/{reference}', [BookingController::class, 'show']);
    Route::post('/my-bookings/{reference}/cancel', [BookingController::class, 'cancel']);

    Route::get('/admin/dashboard', [AdminController::class, 'dashboard']);
    Route::put('/admin/profile', [AuthController::class, 'updateAdminProfile']);
    Route::get('/admin/settings', [AdminController::class, 'settings']);
    Route::put('/admin/settings', [AdminController::class, 'updateSettings']);
    Route::get('/admin/cms', [CmsController::class, 'index']);
    Route::put('/admin/cms/settings', [CmsController::class, 'updateSettings']);
    Route::post('/admin/cms/pages', [CmsController::class, 'storePage']);
    Route::put('/admin/cms/pages/{page}', [CmsController::class, 'updatePage']);
    Route::delete('/admin/cms/pages/{page}', [CmsController::class, 'destroyPage']);
    Route::post('/admin/cms/sections', [CmsController::class, 'storeSection']);
    Route::put('/admin/cms/sections/{section}', [CmsController::class, 'updateSection']);
    Route::delete('/admin/cms/sections/{section}', [CmsController::class, 'destroySection']);
    Route::post('/admin/cms/sections/reorder', [CmsController::class, 'reorderSections']);
    Route::get('/admin/media', [CmsController::class, 'media']);
    Route::post('/admin/media', [CmsController::class, 'uploadMedia']);
    Route::put('/admin/media/{media}', [CmsController::class, 'updateMedia']);
    Route::delete('/admin/media/{media}', [CmsController::class, 'destroyMedia']);
    Route::get('/admin/exports/{resource}', [AdminController::class, 'export']);
    Route::get('/admin/customers/{id}', [AdminController::class, 'showCustomer']);
    Route::get('/admin/{resource}', [AdminController::class, 'index']);
    Route::post('/admin/{resource}', [AdminController::class, 'store']);
    Route::put('/admin/{resource}/{id}', [AdminController::class, 'update']);
    Route::delete('/admin/{resource}/{id}', [AdminController::class, 'destroy']);
    Route::put('/admin/enquiries/{id}', [AdminController::class, 'updateEnquiry']);
    Route::post('/admin/enquiries/{id}/email', [AdminController::class, 'emailEnquiry']);
});

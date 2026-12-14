<?php

namespace Tests\Feature;

use App\Mail\EnquiryMessageMail;
use App\Models\Enquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EnquiryWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Sanctum::actingAs(User::factory()->create(['is_admin' => true]));
    }

    public function test_admin_can_mark_an_enquiry_as_contacted(): void
    {
        $enquiry = $this->createEnquiry();

        $this->putJson("/api/admin/enquiries/{$enquiry->id}", [
            'status' => 'contacted',
        ])->assertOk()
            ->assertJsonPath('data.status', 'contacted');

        $this->assertDatabaseHas('enquiries', [
            'id' => $enquiry->id,
            'status' => 'contacted',
        ]);
    }

    public function test_admin_can_email_a_separate_customer_message(): void
    {
        config(['mail.default' => 'smtp']);
        Mail::fake();
        $enquiry = $this->createEnquiry();

        $this->postJson("/api/admin/enquiries/{$enquiry->id}/email", [
            'message' => 'Your travel request is being reviewed.',
        ])->assertOk()
            ->assertJsonPath('success', true);

        Mail::assertSent(EnquiryMessageMail::class, function (EnquiryMessageMail $mail) use ($enquiry) {
            return $mail->hasTo($enquiry->email)
                && $mail->messageBody === 'Your travel request is being reviewed.'
                && str_contains($mail->render(), 'Your travel request is being reviewed.');
        });

        $this->assertDatabaseHas('enquiries', [
            'id' => $enquiry->id,
            'status' => 'new',
            'internal_notes' => null,
        ]);
    }

    public function test_customer_message_requires_an_email_address(): void
    {
        config(['mail.default' => 'smtp']);
        Mail::fake();
        $enquiry = $this->createEnquiry(['email' => null]);

        $this->postJson("/api/admin/enquiries/{$enquiry->id}/email", [
            'message' => 'Your travel request is being reviewed.',
        ])->assertUnprocessable();

        Mail::assertNothingSent();
    }

    public function test_customer_message_is_not_reported_as_sent_with_log_mailer(): void
    {
        config(['mail.default' => 'log']);
        Mail::fake();
        $enquiry = $this->createEnquiry();

        $this->postJson("/api/admin/enquiries/{$enquiry->id}/email", [
            'message' => 'Your travel request is being reviewed.',
        ])->assertStatus(503)
            ->assertJsonPath('message', 'Outgoing email is not configured. Configure SMTP before sending customer messages.');

        Mail::assertNothingSent();
    }

    private function createEnquiry(array $attributes = []): Enquiry
    {
        return Enquiry::create(array_merge([
            'name' => 'Test Traveller',
            'phone' => '9000000000',
            'email' => 'traveller@example.test',
            'mode' => 'enquiry',
            'status' => 'new',
        ], $attributes));
    }
}

<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class EnquiryMessageMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $travellerName,
        public string $messageBody,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'A message from TodayCabs',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.enquiry-message',
        );
    }
}

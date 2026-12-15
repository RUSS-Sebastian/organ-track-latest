<?php

namespace App\Mail;

use Illuminate\Support\Facades\Http;
use RuntimeException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\MessageConverter;

/**
 * Lightweight HTTPS mail transport for Brevo's transactional API (port 443),
 * used on free cloud hosts (such as Render) that block outbound SMTP ports.
 */
class BrevoTransport extends AbstractTransport
{
    public function __construct(
        private string $apiKey,
        private string $endpoint = 'https://api.brevo.com/v3/smtp/email',
    ) {
        parent::__construct();
    }

    protected function doSend(SentMessage $message): void
    {
        if (trim($this->apiKey) === '') {
            throw new RuntimeException('BREVO_API_KEY is not configured.');
        }

        $email = MessageConverter::toEmail($message->getOriginalMessage());

        $fromAddresses = $email->getFrom();
        $senderAddress = $fromAddresses[0] ?? new Address(
            (string) config('mail.from.address', 'hello@example.com'),
            (string) config('mail.from.name', config('app.name', 'OrganTrack')),
        );

        $formatList = static fn (array $addresses): array => array_values(array_map(
            static fn (Address $addr): array => array_filter([
                'email' => $addr->getAddress(),
                'name' => $addr->getName() ?: null,
            ], static fn ($v) => $v !== null),
            $addresses
        ));

        $payload = array_filter([
            'sender' => array_filter([
                'email' => $senderAddress->getAddress(),
                'name' => $senderAddress->getName() ?: (string) config('mail.from.name', config('app.name', 'OrganTrack')),
            ], static fn ($v) => $v !== null && $v !== ''),
            'to' => $formatList($email->getTo()),
            'cc' => $formatList($email->getCc()),
            'bcc' => $formatList($email->getBcc()),
            'subject' => (string) $email->getSubject(),
            'htmlContent' => $email->getHtmlBody(),
            'textContent' => $email->getTextBody(),
        ], static fn ($v) => $v !== null && $v !== []);

        Http::timeout(15)
            ->acceptJson()
            ->withHeaders(['api-key' => $this->apiKey])
            ->post($this->endpoint, $payload)
            ->throw();
    }

    public function __toString(): string
    {
        return 'brevo';
    }
}

<?php

namespace Tests\Feature;

use App\Mail\BrevoTransport;
use Illuminate\Http\Request;
use Illuminate\Mail\MailManager;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;
use RuntimeException;
use Tests\TestCase;

class HostingConfigTest extends TestCase
{
    public function test_brevo_transport_sends_transactional_payload_over_https(): void
    {
        Http::fake([
            'https://api.brevo.com/v3/smtp/email' => Http::response(['messageId' => '<abc@brevo>'], 201),
        ]);

        config()->set('services.brevo.key', 'xkeysib-test-secret');
        config()->set('services.brevo.endpoint', 'https://api.brevo.com/v3/smtp/email');
        config()->set('mail.from.address', 'organtrack@example.com');
        config()->set('mail.from.name', 'OrganTrack');
        app(MailManager::class)->forgetMailers();

        Mail::mailer('brevo')->raw('Verify your OrganTRACK email.', function ($message) {
            $message->to('user@example.com', 'Daw Mya')
                ->subject('Verify Email');
        });

        Http::assertSent(function ($request) {
            return $request->url() === 'https://api.brevo.com/v3/smtp/email'
                && $request->hasHeader('api-key', 'xkeysib-test-secret')
                && $request['sender']['email'] === 'organtrack@example.com'
                && $request['to'][0]['email'] === 'user@example.com'
                && $request['subject'] === 'Verify Email'
                && str_contains($request['textContent'], 'Verify your OrganTRACK email.');
        });
    }

    public function test_brevo_transport_requires_api_key(): void
    {
        $transport = new BrevoTransport('', 'https://api.brevo.com/v3/smtp/email');
        $email = (new \Symfony\Component\Mime\Email())
            ->from('from@example.com')
            ->to('to@example.com')
            ->subject('Test')
            ->text('Body');

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('BREVO_API_KEY is not configured.');

        $transport->send($email);
    }

    public function test_forwarded_https_proxy_headers_are_trusted(): void
    {
        Route::get('/_test-proxy-scheme', fn (Request $request) => response()->json([
            'secure' => $request->isSecure(),
            'scheme' => $request->getScheme(),
            'root' => $request->getSchemeAndHttpHost(),
        ]));

        $this->withServerVariables([
            'REMOTE_ADDR' => '10.0.0.5',
            'HTTP_X_FORWARDED_PROTO' => 'https',
            'HTTP_X_FORWARDED_HOST' => 'organtrack-api.onrender.com',
            'HTTP_X_FORWARDED_PORT' => '443',
        ])->getJson('/_test-proxy-scheme')
            ->assertOk()
            ->assertJson([
                'secure' => true,
                'scheme' => 'https',
                'root' => 'https://organtrack-api.onrender.com',
            ]);
    }
}

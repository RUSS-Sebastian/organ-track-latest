<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\URL;

class VerifyEmailNotification extends Notification
{
    public const EXPIRY_MINUTES = 60;

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $verificationUrl = $this->verificationUrl($notifiable);

        return (new MailMessage)
            ->subject('Verify your OrganTRACK email / သင့် OrganTRACK အီးမေးလ်ကို အတည်ပြုပါ')
            ->greeting('Welcome to OrganTRACK!')
            ->line('Please tap the button below to verify your email address and activate your account.')
            ->line('သင့်အီးမေးလ်လိပ်စာကို အတည်ပြုပြီး အကောင့်အသုံးပြုနိုင်ရန် အောက်ပါခလုတ်ကို နှိပ်ပါ။')
            ->action('Verify Email / အီးမေးလ် အတည်ပြုရန်', $verificationUrl)
            ->line('This verification link expires in 60 minutes. / ဤအတည်ပြုလင့်ခ်သည် မိနစ် ၆၀ အတွင်း သက်တမ်းကုန်ဆုံးပါမည်။')
            ->line('If you did not create an OrganTRACK account, you can safely ignore this email.')
            ->salutation('OrganTRACK — Wellness guide, not a medical diagnosis.');
    }

    protected function verificationUrl(object $notifiable): string
    {
        $params = [
            'id' => $notifiable->getKey(),
            'hash' => sha1($notifiable->getEmailForVerification()),
        ];

        if (($notifiable->language_preference ?? 'Eng') === 'Bur') {
            $params['lang'] = 'my';
        }

        return URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(self::EXPIRY_MINUTES),
            $params
        );
    }
}

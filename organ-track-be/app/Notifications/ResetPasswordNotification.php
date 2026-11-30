<?php

namespace App\Notifications;

use App\Services\FrontendUrl;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ResetPasswordNotification extends Notification
{
    public const EXPIRY_MINUTES = 60;

    public function __construct(public string $token)
    {
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Reset your OrganTRACK password / သင့် OrganTRACK စကားဝှက်ကို ပြန်သတ်မှတ်ပါ')
            ->greeting('Welcome to OrganTRACK!')
            ->line('We received a request to reset the password for your OrganTRACK account.')
            ->line('သင့် OrganTRACK အကောင့်၏ စကားဝှက်ကို ပြန်သတ်မှတ်ရန် တောင်းဆိုချက် လက်ခံရရှိပါသည်။')
            ->action('Reset Password / စကားဝှက် ပြန်သတ်မှတ်ရန်', $this->resetUrl($notifiable))
            ->line('This link expires in 60 minutes. / ဤလင့်ခ်သည် မိနစ် ၆၀ အတွင်း သက်တမ်းကုန်ဆုံးပါမည်။')
            ->line('If you did not ask to reset your password, you can ignore this email. Your password will not change.')
            ->salutation('OrganTRACK — Wellness guide, not a medical diagnosis.');
    }

    public function resetUrl(object $notifiable): string
    {
        $params = [
            'token' => $this->token,
            'email' => $notifiable->getEmailForPasswordReset(),
        ];

        if (($notifiable->language_preference ?? 'Eng') === 'Bur') {
            $params['lang'] = 'my';
        }

        return FrontendUrl::to('/reset-password?'.http_build_query($params));
    }
}

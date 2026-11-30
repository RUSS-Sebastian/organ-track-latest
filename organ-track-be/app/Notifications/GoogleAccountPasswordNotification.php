<?php

namespace App\Notifications;

use App\Services\FrontendUrl;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class GoogleAccountPasswordNotification extends Notification
{
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $loginUrl = FrontendUrl::to('/login').(($notifiable->language_preference ?? 'Eng') === 'Bur' ? '?lang=my' : '');

        return (new MailMessage)
            ->subject('Your OrganTRACK account uses Google / သင့် OrganTRACK အကောင့်သည် Google ဖြင့် ဝင်ပါသည်')
            ->greeting('Welcome to OrganTRACK!')
            ->line('Your account signs in with Google, so it has no password to reset.')
            ->line('သင့်အကောင့်သည် Google ဖြင့် ဝင်ရောက်သောကြောင့် ပြန်သတ်မှတ်ရန် စကားဝှက် မရှိပါ။')
            ->action('Continue with Google / Google ဖြင့် ဆက်လုပ်ရန်', $loginUrl)
            ->line('If you did not ask for this, you can ignore this email.')
            ->line('သင်က ဤအရာကို မတောင်းဆိုခဲ့ပါက ဤအီးမေးလ်ကို လျစ်လျူရှုနိုင်ပါသည်။')
            ->salutation('OrganTRACK — Wellness guide, not a medical diagnosis.');
    }
}

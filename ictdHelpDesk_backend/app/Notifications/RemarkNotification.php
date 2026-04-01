<?php

namespace App\Notifications;

use App\Http\Resources\RemarksResource;
use App\Models\Remark;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Log;

class RemarkNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public Remark $remark
    )
    {
        //
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    /**
     * Get the mail representation of the notification.
     */
    //     public function toMail(object $notifiable): MailMessage
    //     {
    //         return (new MailMessage)
    //         ->line('The introduction to the notification.')
    //         ->action('Notification Action', url('/'))
    //         ->line('Thank you for using our application!');
    // }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray($notifiable): array
    {
        return [
            "message" => "A new remark has been created",
            "action" => "New Remark",
            "remark" => RemarksResource::make($this->remark)->resolve(),
        ];
    }

    public function toBroadcast($notifiable): BroadcastMessage
    {
        Log::info("Broadcasting RemarkNotification to user ID: {$notifiable->id}");
        return new BroadcastMessage([
            "notifiable_id" => $notifiable->id,
            "message" => "A new remark has been created",
            "action" => "New Remark",
            "remark" => RemarksResource::make($this->remark)->resolve(),
        ]);
    }
}

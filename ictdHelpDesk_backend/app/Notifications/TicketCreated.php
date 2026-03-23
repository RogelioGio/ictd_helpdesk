<?php

namespace App\Notifications;

use App\Http\Resources\TicketResource;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Log;

class TicketCreated extends Notification implements ShouldQueue
{
    use Queueable;

    protected $ticket;
    protected $recipient;

    /**
     * Create a new notification instance.
     */
    public function __construct($ticket, $recipient)
    {
        $this->ticket = $ticket;
        $this->recipient = $recipient;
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
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'ticket_created' => TicketResource::make($this->ticket),
            'message' => 'A new ticket has been created.',
        ];
    }


    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage([
            'notifiable_id' => $notifiable->notificateble_id,
            'ticket_created' => TicketResource::make($this->ticket),
            'message' => 'A new ticket has been created.',
        ]);
    }

    public function broadcastOn()
    {
        $id = $this->recipient->id;
        Log::info("Broadcasting to User ID: " . $id);
        // new PrivateChannel('App.Models.User.' . $id);
        return Log::info("Broadcasting to User ID: " . $id);

    }
}

<?php

namespace App\Observers;

use App\Models\Ticket;
use App\Models\User;
use App\Notifications\TicketAssigned;
use App\Notifications\TicketCreatedNotification;
use App\Notifications\TicketRelevanceUpdate;
use App\Notifications\TicketStatusUpdate;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Notification;

class TicketObserver
{
    /**
     * Handle the Ticket "created" event.
     */
    public function created(Ticket $ticket): void
    {
        $responders = User::whereHas('account_role', function($query) {
            $query->whereIn('name', ['System Admin', 'Administrator', 'Manager']);
        })->get();

        if($responders->isNotEmpty()) {
            Notification::send($responders, new TicketCreatedNotification($ticket));
        }


    }

    /**
     * Handle the Ticket "updated" event.
     */
    public function updated(Ticket $ticket): void
    {
        if($ticket->wasChanged('priority_id')) {
            $actor = Auth::id();

            $personsToNotify = collect([$ticket->requester_id]);

            if($ticket->responder()->exists()){
                $responderIds = $ticket->responder->pluck('id');
                $personsToNotify = $personsToNotify->concat($responderIds);
            }

            $adminAndManagers = User::whereHas('account_role', function($query) {
                $query->whereIn('name', ['System Admin', 'Administrator', 'Manager']);
            })->get();
            $personsToNotify = $personsToNotify->concat($adminAndManagers->pluck('id'))->unique();

            $recipients = $personsToNotify
            ->unique()
            ->filter()
            ->reject(fn($id) => $id === $actor)
            ->values();

            if($recipients->isNotEmpty()) {
                $users = User::whereIn('id', $recipients)->get();
                Notification::send($users, new TicketRelevanceUpdate($ticket));
            }

        }
        if($ticket->wasChanged('status_id')) {
            $actor = Auth::id();

            $isFirstAssignment = $ticket->getOriginal('status_id') == 1 && $ticket->status_id == 2;

            $responderIds = $ticket->responder()->pluck('id');
            $adminAndManagers = User::whereHas('account_role', function($query) {
                $query->whereIn('name', ['System Admin', 'Administrator', 'Manager']);
            })->pluck('id');

            // if ($isFirstAssignment && $responderIds->isNotEmpty()){
            //     $responderToNotify = User::whereIn('id', $responderIds->reject(fn($id) => $id === $actor))->get();
            //     Notification::send($responderToNotify, new TicketAssigned($ticket));

            //     $other = collect([$ticket->requester_id])
            //     ->concat($adminAndManagers)
            //     ->unique()->reject(fn($id) => $id === $actor)
            //     ->values();

            //     $involvedUsers = User::whereIn('id', $other)->get();
            //     Notification::send($involvedUsers, new TicketStatusUpdate($ticket));
            // }
        }
    }

    /**
     * Handle the Ticket "deleted" event.
     */
    public function deleted(Ticket $ticket): void
    {
        //
    }

    /**
     * Handle the Ticket "restored" event.
     */
    public function restored(Ticket $ticket): void
    {
        //
    }

    /**
     * Handle the Ticket "force deleted" event.
     */
    public function forceDeleted(Ticket $ticket): void
    {
        //
    }
}

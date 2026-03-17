<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
}, ['guards' => ['sanctum']]);

Broadcast::channel('ticket.{role}', function ($user, $role) {
    return $user->account_role_id == $role;
}, ['guards' => ['sanctum']]);

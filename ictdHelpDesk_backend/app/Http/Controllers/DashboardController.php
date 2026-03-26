<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function initialze()
    {
        $totalTicket = Ticket::count();

        $today = now()->toDateString();
        $yesterday = now()->subDay()->toDateString();
        $stats = Ticket::query()
            ->selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->whereDate('created_at', '>=', $yesterday)
            ->groupBy('date')
            ->pluck('count', 'date');

        $todayTicketsCount = (int) $stats->get($today, 0);
        $yesterdayTicketsCount = (int) $stats->get($yesterday, 0);


        return response()->json([
            'total_ticket' => $totalTicket,
            'ticket_volume_growth' => $yesterdayTicketsCount > 0 ? round(($todayTicketsCount - $yesterdayTicketsCount) / $yesterdayTicketsCount * 100) : 100,
        ]);
    }
}

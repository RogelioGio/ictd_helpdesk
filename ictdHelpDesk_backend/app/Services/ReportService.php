<?php

namespace App\Services;
use App\Models\User;
use App\Models\Ticket;
use Illuminate\Support\Str;


class ReportService
{

protected function applyFilters($query, $filters)
    {
        if (!empty($filters['status_filter'])) {
            $query->where('status_id', $filters['status_filter']);
        }

        if (($filters['filter_type'] ?? '') === 'monthly') {
            $query->whereMonth('created_at', now()->month)
                  ->whereYear('created_at', now()->year);
        }

        if (!empty($filters['department_id'])) {
            $query->whereHas('requester', function ($q) use ($filters) {
                $q->where('office_department_division_id', $filters['department_id']);
            });
        }

        return $query;
    }

public function getSummaryData($filters){

$query = Ticket::with(['requester.office_department_division']);

// Handle multiple departments (an array)
if (!empty($filters['department_ids'])) {
    $deptIds = $filters['department_ids'];

    // If it's a string (e.g., "1,2,3,4"), turn it into an array [1, 2, 3, 4]
    if (is_string($deptIds)) {
        $deptIds = explode(',', $deptIds);
    }

  
    if (is_array($deptIds) && count($deptIds) > 0) {
        $query->whereHas('requester', function ($q) use ($deptIds) {
            $q->whereIn('office_department_division_id', $deptIds);
        });
    }
}$entries = $query->get();

return $entries->groupBy(fn($t) => $t->requester->office_department_division->name ?? 'Unassigned')
        ->map(fn($dept) => [
            $dept->where('status_id', 1)->count(), 
            $dept->where('status_id', 2)->count(), 
            $dept->where('status_id', 3)->count(), 
            $dept->where('status_id', 4)->count(), 
            $dept->where('status_id', 5)->count(), 
            $dept->where('status_id', 6)->count(), 
            $dept->count(),                        
        ]);



}
public function generateReportId($reportType)
    {
        // Hard-coded mapping: If 'summary' is picked, prefix is 'TS'
        $prefix = match ($reportType) {
            'summary'     => 'TS',
            'department'  => 'DEPT',
            'cancellation' => 'CAN',
            default       => 'RPT', // Fallback prefix
        };

        $datePart = now()->format('mdy'); // 031826
        $randomPart = strtoupper(Str::random(4)); // A1B1

        return "{$prefix}-RPT-{$datePart}-{$randomPart}";
    }

public function getOfficerPerformanceData($filters)
    {
        $query = Ticket::with(['responder', 'feedback']);
        $tickets = $this->applyFilters($query, $filters)->get();
        
        $stats = [];
        foreach ($tickets as $ticket) {
            foreach ($ticket->responder as $officer) {
                $name = $officer->firstName . ' ' . $officer->lastName;
                if (!isset($stats[$name])) {
                    $stats[$name] = ['total' => 0, 'feedback' => 0];
                }
                $stats[$name]['total']++;
                if ($ticket->feedback) $stats[$name]['feedback']++;
            }
        }
        return collect($stats);
    }

public function getCancellationData($filters){
    
$query = Ticket::where('status_id', 6)->with(['cancelReasons','requester.office_department_division']);
$entries = $this->applyFilters($query, $filters)->get();
$totalCount = max($entries->count(), 1);

$byReason = $entries->flatMap->cancelReasons
            ->groupBy(fn($r) => strtoupper($r->pivot->custom_reason ?? $r->reason ?? 'UNDEFINED'))
            ->map(fn($group) => [
                'count' => $group->count(),
                'rate'  => number_format(($group->count() / $totalCount) * 100, 2) . '%'
            ]);

        // Table 2: By Department
        $byDept = $entries->groupBy(fn($t) => strtoupper($t->requester->office_department_division->name ?? 'UNKNOWN'))
            ->map(fn($group) => [
                'total'    => $group->count(),
                'resolved' => $group->filter(fn($t) => $t->cancelReasons->contains('id', 2))->count(),
                'percent'  => number_format(($group->count() / $totalCount) * 100, 2) . '%'
            ]);

            return ['reasons' => $byReason, 'departments' => $byDept];

}

public function getSatisfactionData($filters)
{
    $query = Ticket::has('feedback')->with(['feedback', 'category', 'responder']);

    // 1. Apply Officer Filter
    if (!empty($filters['officer_id'])) {
        $query->whereHas('responder', function ($q) use ($filters) {
            $q->where('users.id', $filters['officer_id']);
        });
    }

    // 2. Apply existing filters (Date, Department, etc.)
    $tickets = $this->applyFilters($query, $filters)->get();

    // 3. Process categories (Same as before)
    $categories = $tickets->groupBy('category.name')->map(function ($group, $categoryName) {
        $dimensions = ['responsiveness', 'communication', 'assurance', 'reliability', 'integrity', 'outcome'];
        
        $dimensionData = collect($dimensions)->map(function ($dim) use ($group) {
            // Accessing the feedback relationship columns
            $avg = round($group->avg(fn($t) => $t->feedback->$dim), 1);
            $pct = ($avg / 5) * 100;
            
            return [
                'name' => ucfirst($dim),
                'average' => $avg,
                'percentage' => $pct . '%',
                'interpretation' => $this->getInterpretation($pct)
            ];
        });

        // Calculate average of the percentages
        $totalPct = $dimensionData->avg(fn($d) => (float)$d['percentage']);

        return [
            'category_name' => $categoryName,
            'dimensions' => $dimensionData,
            'category_rating' => round($totalPct) . '%',
            'category_interpretation' => $this->getInterpretation($totalPct)
        ];
    })->values();

    return $categories;
}
private function getInterpretation($pct) 
    {
        return match(true) {
            $pct >= 90 => 'Excellent',
            $pct >= 80 => 'Very Good',
            $pct >= 70 => 'Good',
            $pct >= 60 => 'Fair',
            default    => 'Poor',
        };
    }
}
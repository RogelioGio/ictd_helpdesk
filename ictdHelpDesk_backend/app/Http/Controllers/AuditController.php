<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

namespace App\Http\Controllers;

use App\Models\Audit;
use Illuminate\Http\Request;

class AuditController extends Controller
{
   
    public function index($type, $id)
    {
      
        $modelClass = "App\\Models\\" . ucfirst($type);

        $history = Audit::where('auditable_type', $modelClass)
            ->where('auditable_id', $id)
            ->with('user')
            ->latest()
            ->get();

        return view('audits.index', compact('history'));
    }
}
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Defaulter;
use App\Models\Circle;
use Illuminate\Http\Request;

class DashboardController extends Controller
{

//   statusGroup ------------------------------------------------------------------------------------------->

    private function statusGroup($status)
    {
        return $status === 'Pending Notice' ? 'Active' : 'Disconnected';
    }
//   getSummaryData ------------------------------------------------------------------------------------------->

    public function getSummaryData()
    {
        try {
            $all = Defaulter::all();
            $total = $all->count();

            $typeBreakdown = $all->groupBy('type')->map(fn($g, $key) => [
                'type' => $key,
                'count' => $g->count(),
            ])->values();

            $statusBreakdown = $all->groupBy(fn($d) => $this->statusGroup($d->disconnection_status))
                ->map(fn($g, $key) => [
                    'status' => $key,
                    'count' => $g->count(),
                ])->values();

            $tariffBreakdown = $all->groupBy('tariff_group')->map(fn($g, $key) => [
                'tariff' => $key,
                'count' => $g->count(),
            ])->values();

            $totalOutstanding = $all->sum('outstanding_arrears');

            $circleData = Circle::withCount('defaulters')
                ->withSum('defaulters as total_outstanding', 'outstanding_arrears')
                ->get();

            return response()->json([
                'success' => true,
                'summary' => [
                    'total_defaulters' => $total,
                    'total_outstanding' => $totalOutstanding,
                ],
                'type_breakdown' => $typeBreakdown,
                'status_breakdown' => $statusBreakdown,
                'tariff_breakdown' => $tariffBreakdown,
                'circle_data' => $circleData
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch dashboard data',
                'error' => $e->getMessage()
            ], 500);
        }
    }
//   getDefaultersList ------------------------------------------------------------------------------------------->

    public function getDefaultersList(Request $request)
    {
        try {
            $query = Defaulter::with('circle');

            if ($request->filled('search')) {
                $searchTerm = $request->search;
                $query->where(function ($q) use ($searchTerm) {
                    $q->where('consumer_name', 'like', '%' . $searchTerm . '%')
                        ->orWhere('reference_number', 'like', '%' . $searchTerm . '%');
                });
            }

            if ($request->filled('circle_id')) {
                $query->where('circle_id', $request->circle_id);
            }

            if ($request->filled('status')) {
                $query->where('disconnection_status', $request->status);
            }

            $defaulters = $query->latest()->paginate(10);

            return response()->json(['success' => true, 'data' => $defaulters], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch defaulters list',
                'error' => $e->getMessage()
            ], 500);
        }
    }
//   store ------------------------------------------------------------------------------------------->

    public function store(Request $request)
    {
        $user = $request->user();
        if (!$user || !method_exists($user, 'hasRole') || (!$user->hasRole('Admin') && !$user->hasRole('Super-Admin'))) {
            return response()->json(['message' => 'Unauthorized action.'], 403);
        }

        $validated = $request->validate([
            'consumer_name' => 'required|string|max:255',
            'reference_number' => 'required|string|unique:defaulters,reference_number',
            'outstanding_arrears' => 'required|numeric|min:0',
            'months_overdue' => 'required|integer|min:0',
            'tariff' => 'required|string',
            'tariff_group' => 'required|string|in:DOM,IND,AGRI,OTHER,COM',
            'type' => 'required|string|in:Private,Govt',
            'disconnection_status' => 'required|string|in:Pending Notice,Meter Removed,Line Severed',
            'circle_id' => 'required|exists:circles,id',
            'last_reading_date' => 'required|date',
        ]);

        $defaulter = Defaulter::create($validated);

        return response()->json(['success' => true, 'data' => $defaulter], 201);
    }
//   update ------------------------------------------------------------------------------------------->

    public function update(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || !method_exists($user, 'hasRole') || (!$user->hasRole('Admin') && !$user->hasRole('Super-Admin'))) {
            return response()->json(['message' => 'Unauthorized action.'], 403);
        }

        $defaulter = Defaulter::findOrFail($id);

        $validated = $request->validate([
            'consumer_name' => 'sometimes|string|max:255',
            'outstanding_arrears' => 'sometimes|numeric|min:0',
            'months_overdue' => 'sometimes|integer|min:0',
            'type' => 'sometimes|string|in:Private,Govt',
            'disconnection_status' => 'sometimes|string|in:Pending Notice,Meter Removed,Line Severed',
            'circle_id' => 'sometimes|exists:circles,id',
            'last_reading_date' => 'sometimes|date',
        ]);

        $defaulter->update($validated);

        return response()->json(['success' => true, 'data' => $defaulter]);
    }
//   destroy ------------------------------------------------------------------------------------------->

    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || !method_exists($user, 'hasRole') || !$user->hasRole('Super-Admin')) {
            return response()->json(['message' => 'Only Super-Admins can drop records.'], 403);
        }

        $defaulter = Defaulter::findOrFail($id);
        $defaulter->delete();

        return response()->json(['success' => true, 'message' => 'Record expunged successfully.']);
    }
}
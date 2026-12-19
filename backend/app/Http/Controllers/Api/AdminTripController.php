<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Trip;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminTripController extends Controller
{
    /**
     * Связи, необходимые для просмотра заявки.
     */
    private function tripRelations(): array
    {
        return [
            'user:id,name,email',
            'stops.country',
            'stops.city',
            'stops.hotel',
            'stops.hotelRoom.roomType',
            'flights',
        ];
    }

    /**
     * Получение заявок и общей статистики для административной панели.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => [
                'sometimes',
                'string',
                'in:pending,confirmed,rejected',
            ],
        ]);

        // Статистика рассчитывается по всем заявкам,
        // независимо от выбранной вкладки.
        $statistics = Trip::query()
            ->whereIn('status', ['pending', 'confirmed', 'rejected'])
            ->selectRaw('
                COUNT(*) as total,
                COUNT(*) FILTER (WHERE status = ?) as pending,
                COUNT(*) FILTER (WHERE status = ?) as confirmed,
                COUNT(*) FILTER (WHERE status = ?) as rejected
            ', ['pending', 'confirmed', 'rejected'])
            ->first();

        // Список заявок учитывает выбранный фильтр.
        $query = Trip::query()
            ->whereIn('status', ['pending', 'confirmed', 'rejected'])
            ->with($this->tripRelations())
            ->latest();

        if (!empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        return response()->json([
            'data' => $query->get(),
            'statistics' => [
                'total' => (int) $statistics->total,
                'pending' => (int) $statistics->pending,
                'confirmed' => (int) $statistics->confirmed,
                'rejected' => (int) $statistics->rejected,
            ],
        ]);
    }

    /**
     * Подтверждение или отклонение заявки.
     */
    public function updateStatus(Request $request, Trip $trip): JsonResponse
    {
        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                'in:confirmed,rejected',
            ],
        ]);

        if ($trip->status !== 'pending') {
            return response()->json([
                'message' => 'Обрабатывать можно только ожидающие заявки.',
            ], 422);
        }

        $trip->update([
            'status' => $validated['status'],
        ]);

        $trip->load($this->tripRelations());

        return response()->json([
            'message' => $validated['status'] === 'confirmed'
                ? 'Заявка подтверждена.'
                : 'Заявка отклонена.',
            'data' => $trip,
        ]);
    }
}
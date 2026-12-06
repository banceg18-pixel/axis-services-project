<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\PlatformOverview;
use App\Domain\Admin\SystemHealth;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

final class OverviewController extends Controller
{
    public function overview(PlatformOverview $overview): JsonResponse
    {
        return response()->json(['data' => $overview->build()]);
    }

    public function health(SystemHealth $health): JsonResponse
    {
        return response()->json(['data' => $health->check()]);
    }

    /** Santé publique : statut global seulement, aucun détail interne. */
    public function publicHealth(SystemHealth $health): JsonResponse
    {
        $result = $health->check();

        return response()->json(['status' => $result['status']], $result['status'] === 'down' ? 503 : 200);
    }
}

<?php

namespace App\Http\Controllers\Developer;

use App\Domain\Developer\ApiKeyService;
use App\Domain\Developer\MemberGate;
use App\Http\Controllers\Controller;
use App\Http\Requests\Developer\StoreApiKeyRequest;
use App\Http\Resources\Developer\ApiKeyResource;
use App\Models\ApiKey;
use App\Models\ApiRequestLog;
use App\Support\CurrentBusiness;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class ApiKeyController extends Controller
{
    public function __construct(private readonly CurrentBusiness $context, private readonly ApiKeyService $keys) {}

    public function index(): AnonymousResourceCollection
    {
        MemberGate::ensureDeveloper($this->context);

        return ApiKeyResource::collection(
            ApiKey::where('business_id', $this->context->business()->id)->latest()->get()
        );
    }

    public function store(StoreApiKeyRequest $request): JsonResponse
    {
        MemberGate::ensureDeveloper($this->context);

        [$apiKey, $plain] = $this->keys->create(
            $this->context->business(),
            $request->user(),
            $request->validated('name'),
            $request->validated('mode'),
            $request->validated('scopes'),
        );

        return (new ApiKeyResource($apiKey))->additional(['secret' => $plain, 'secret_notice' => 'Copiez cette clé maintenant : elle ne sera plus jamais affichée.'])
            ->response()->setStatusCode(201);
    }

    public function roll(Request $request, string $id): JsonResponse
    {
        MemberGate::ensureDeveloper($this->context);
        $request->validate(['immediately' => ['sometimes', 'boolean']]);

        $old = $this->find($id);
        abort_if($old->revoked_at !== null, 409, 'Cette clé est déjà révoquée.');

        [$new, $plain] = $this->keys->roll($old, $request->user(), $request->boolean('immediately'));

        return (new ApiKeyResource($new))->additional(['secret' => $plain, 'replaced_key_id' => $old->id])
            ->response()->setStatusCode(201);
    }

    public function destroy(Request $request, string $id): ApiKeyResource
    {
        MemberGate::ensureDeveloper($this->context);
        $apiKey = $this->find($id);
        $this->keys->revoke($apiKey, $request->user());

        return new ApiKeyResource($apiKey->refresh());
    }

    public function logs(string $id): JsonResponse
    {
        MemberGate::ensureDeveloper($this->context);
        $apiKey = $this->find($id);

        $logs = ApiRequestLog::where('api_key_id', $apiKey->id)->latest('created_at')->limit(100)
            ->get(['id', 'method', 'path', 'status', 'ip', 'duration_ms', 'created_at']);

        return response()->json(['data' => $logs]);
    }

    private function find(string $id): ApiKey
    {
        return ApiKey::where('business_id', $this->context->business()->id)->findOrFail($id);
    }
}

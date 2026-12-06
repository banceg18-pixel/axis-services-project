<?php

namespace App\Http\Controllers\Developer;

use App\Domain\Developer\MemberGate;
use App\Domain\Webhooks\WebhookDispatcher;
use App\Domain\Webhooks\WebhookEndpointService;
use App\Http\Controllers\Controller;
use App\Http\Requests\Developer\StoreWebhookEndpointRequest;
use App\Http\Resources\Developer\WebhookDeliveryResource;
use App\Http\Resources\Developer\WebhookEndpointResource;
use App\Jobs\Webhooks\DeliverWebhook;
use App\Models\WebhookDelivery;
use App\Models\WebhookEndpoint;
use App\Support\CurrentBusiness;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

/**
 * Points de terminaison des webhooks : espace commerçant (session) et API v1 (clé API).
 * Avec une clé API, seuls les points de terminaison du mode de la clé sont visibles et créés.
 */
final class WebhookEndpointController extends Controller
{
    public function __construct(private readonly CurrentBusiness $context, private readonly WebhookEndpointService $service) {}

    public function index(): AnonymousResourceCollection
    {
        $this->authorizeMember();

        return WebhookEndpointResource::collection($this->query()->latest()->get());
    }

    public function store(StoreWebhookEndpointRequest $request): JsonResponse
    {
        $this->authorizeMember();

        $mode = $this->context->apiKey ? $this->context->mode : ($request->validated('mode') ?? $this->context->mode);
        [$endpoint, $secret] = $this->service->create(
            $this->context->business(),
            $mode,
            $request->validated('url'),
            $request->validated('events'),
            $this->context->actorType(),
            $this->context->actorId(),
        );

        return (new WebhookEndpointResource($endpoint))
            ->additional(['secret' => $secret, 'secret_notice' => 'Conservez ce secret : il sert à vérifier la signature des webhooks et ne sera plus affiché.'])
            ->response()->setStatusCode(201);
    }

    public function show(string $id): WebhookEndpointResource
    {
        $this->authorizeMember();

        return new WebhookEndpointResource($this->find($id));
    }

    public function destroy(string $id): WebhookEndpointResource
    {
        $this->authorizeMember();
        $endpoint = $this->find($id);
        $this->service->delete($endpoint, $this->context->actorType(), $this->context->actorId());

        return new WebhookEndpointResource($endpoint->refresh());
    }

    public function rotateSecret(string $id): JsonResponse
    {
        $this->authorizeMember();
        $secret = $this->service->rotateSecret($this->find($id));

        return response()->json(['secret' => $secret]);
    }

    public function enable(string $id): WebhookEndpointResource
    {
        $this->authorizeMember();
        $endpoint = $this->find($id);
        $this->service->assertUrlAllowed($endpoint->url, $endpoint->mode);
        $this->service->enable($endpoint);

        return new WebhookEndpointResource($endpoint->refresh());
    }

    public function test(string $id, WebhookDispatcher $dispatcher): JsonResponse
    {
        $this->authorizeMember();
        $endpoint = $this->find($id);
        abort_if($endpoint->status !== 'active', 409, 'Ce point de terminaison est désactivé.');

        $delivery = $dispatcher->deliver($endpoint, 'evt_'.Str::lower((string) Str::ulid()), 'webhook.ping', $endpoint->mode, [
            'object' => 'ping',
            'message' => 'Événement de test envoyé depuis Kassa.',
        ]);

        return (new WebhookDeliveryResource($delivery->refresh()))->response()->setStatusCode(202);
    }

    public function deliveries(string $id): AnonymousResourceCollection
    {
        $this->authorizeMember();
        $endpoint = $this->find($id);

        return WebhookDeliveryResource::collection(
            WebhookDelivery::where('webhook_endpoint_id', $endpoint->id)->latest()->paginate(25)
        );
    }

    public function retryDelivery(string $deliveryId): JsonResponse
    {
        $this->authorizeMember();
        $delivery = WebhookDelivery::whereIn('webhook_endpoint_id', $this->query()->select('id'))->findOrFail($deliveryId);
        abort_if($delivery->delivered_at !== null, 409, 'Cette livraison a déjà réussi.');

        $delivery->forceFill(['failed_at' => null, 'next_attempt_at' => now()])->save();
        DeliverWebhook::dispatch($delivery->id);

        return (new WebhookDeliveryResource($delivery->refresh()))->response()->setStatusCode(202);
    }

    private function authorizeMember(): void
    {
        if (! $this->context->apiKey) {
            MemberGate::ensureDeveloper($this->context);
        }
    }

    private function query()
    {
        $query = WebhookEndpoint::where('business_id', $this->context->business()->id);

        return $this->context->apiKey ? $query->where('mode', $this->context->mode) : $query;
    }

    private function find(string $id): WebhookEndpoint
    {
        return $this->query()->findOrFail($id);
    }
}

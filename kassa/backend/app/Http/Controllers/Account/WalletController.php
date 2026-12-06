<?php

namespace App\Http\Controllers\Account;

use App\Domain\Wallet\WalletService;
use App\Domain\Wallet\WalletVerificationService;
use App\Http\Controllers\Controller;
use App\Http\Requests\Account\WalletRequest;
use App\Http\Resources\Account\WalletAddressResource;
use App\Models\WalletAddress;
use App\Support\CurrentBusiness;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class WalletController extends Controller
{
    public function __construct(
        private readonly CurrentBusiness $context,
        private readonly WalletService $wallets,
        private readonly WalletVerificationService $verification,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $query = $this->context->business()->walletAddresses()->latest();
        if (! $request->boolean('include_archived')) {
            $query->whereNull('archived_at');
        }

        return WalletAddressResource::collection($query->get());
    }

    public function store(WalletRequest $request): JsonResponse
    {
        $wallet = $this->wallets->add($this->context->business(), $request->validated('address'), $request->validated('label'));

        return (new WalletAddressResource($wallet))->response()->setStatusCode(201);
    }

    public function show(string $wallet): WalletAddressResource
    {
        return new WalletAddressResource($this->find($wallet));
    }

    public function update(WalletRequest $request, string $wallet): WalletAddressResource
    {
        return new WalletAddressResource($this->wallets->rename($this->find($wallet), $request->validated('label')));
    }

    /** Changement d'adresse principale : ré-authentification par mot de passe obligatoire. */
    public function makePrimary(Request $request, string $wallet): WalletAddressResource
    {
        $request->validate(['password' => ['required', 'string']]);
        if (! Hash::check($request->input('password'), $request->user()->password)) {
            throw ValidationException::withMessages(['password' => 'Mot de passe incorrect.']);
        }

        return new WalletAddressResource($this->wallets->setPrimary($this->find($wallet), $request->user()));
    }

    public function destroy(string $wallet): JsonResponse
    {
        $this->wallets->archive($this->find($wallet));

        return response()->json(['message' => 'Adresse archivée.']);
    }

    public function history(string $wallet): JsonResponse
    {
        $walletAddress = $this->find($wallet);
        $requests = $walletAddress->paymentRequests();

        return response()->json(['data' => [
            'payment_requests_count' => (clone $requests)->count(),
            'first_used_at' => (clone $requests)->min('created_at'),
            'last_used_at' => (clone $requests)->max('created_at'),
            'recent' => (clone $requests)->latest()->limit(10)->get(['id', 'reference', 'mode', 'status', 'amount_requested', 'created_at'])
                ->map(fn ($r) => [
                    'id' => $r->id, 'reference' => $r->reference, 'mode' => $r->mode, 'status' => $r->status->value,
                    'amount_requested_units' => (string) $r->amount_requested, 'created_at' => $r->created_at?->toIso8601String(),
                ]),
        ]]);
    }

    public function signatureChallenge(string $wallet): JsonResponse
    {
        return response()->json(['data' => $this->verification->createSignatureChallenge($this->find($wallet))]);
    }

    public function verifySignature(Request $request, string $wallet): WalletAddressResource
    {
        $request->validate(['signature' => ['required', 'string', 'max:200']]);

        return new WalletAddressResource($this->verification->verifySignature($this->find($wallet), $request->input('signature'), $request->user()));
    }

    public function transferChallenge(string $wallet): JsonResponse
    {
        return response()->json(['data' => $this->verification->createTransferChallenge($this->find($wallet))]);
    }

    public function verifyTransfer(Request $request, string $wallet): WalletAddressResource
    {
        $request->validate(['tx_hash' => ['required', 'string', 'regex:/^(0x)?[0-9a-fA-F]{64}$|^sim_[A-Za-z0-9_]{1,76}$/']]);
        $txHash = strtolower(preg_replace('/^0x/i', '', $request->input('tx_hash')));

        return new WalletAddressResource($this->verification->verifyTransfer($this->find($wallet), $txHash, $this->context->mode, $request->user()));
    }

    /** Une adresse d'un autre commerçant est introuvable (404), jamais « interdite ». */
    private function find(string $id): WalletAddress
    {
        return $this->context->business()->walletAddresses()->findOrFail($id);
    }
}

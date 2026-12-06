<?php

namespace App\Http\Controllers\Billing;

use App\Domain\Fees\FeeLedger;
use App\Domain\Fees\FeeRuleService;
use App\Domain\Platform\PlatformSettings;
use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\BillingPolicyRequest;
use App\Http\Requests\Billing\FeeAdjustmentRequest;
use App\Http\Requests\Billing\FeeRuleRequest;
use App\Http\Requests\Billing\ReasonRequest;
use App\Http\Resources\Billing\FeeEntryResource;
use App\Http\Resources\Billing\FeeRuleResource;
use App\Models\Business;
use App\Models\FeeLedgerEntry;
use App\Models\FeeRule;
use App\Support\Money\Usdt;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use InvalidArgumentException;

/** Règles de commission, corrections du registre, politique de facturation, adresse de réception Kassa. */
final class AdminFeeController extends Controller
{
    public function rules(Request $request): AnonymousResourceCollection
    {
        $businessId = $request->validate(['business_id' => ['sometimes', 'string']])['business_id'] ?? null;

        return FeeRuleResource::collection(
            FeeRule::query()->when($businessId, fn ($q) => $q->where('business_id', $businessId))
                ->orderBy('scope')->latest('valid_from')->get()
        );
    }

    public function storeRule(FeeRuleRequest $request, FeeRuleService $service): JsonResponse
    {
        $data = $request->validated();
        $rule = $service->create([
            'scope' => $data['scope'],
            'business_id' => $data['business_id'] ?? null,
            'rate_bps' => (int) $data['rate_bps'],
            'fixed_fee_units' => isset($data['fixed_fee']) ? (string) Usdt::toUnits($data['fixed_fee']) : '0',
            'min_fee_units' => isset($data['min_fee']) ? (string) Usdt::toUnits($data['min_fee']) : '0',
        ], isset($data['valid_from']) ? CarbonImmutable::parse($data['valid_from']) : now(), $data['reason'], $request->user());

        return (new FeeRuleResource($rule))->response()->setStatusCode(201);
    }

    public function reverse(ReasonRequest $request, FeeLedgerEntry $entry, FeeLedger $ledger): JsonResponse
    {
        try {
            $reversal = $ledger->reverse($entry, $request->validated('reason'), $request->user());
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return (new FeeEntryResource($reversal))->response()->setStatusCode(201);
    }

    public function adjust(FeeAdjustmentRequest $request, Business $business, FeeLedger $ledger): JsonResponse
    {
        $raw = $request->validated('amount');
        $units = Usdt::toUnits(ltrim($raw, '-'));
        $entry = $ledger->adjust($business, str_starts_with($raw, '-') ? $units->negated() : $units,
            $request->validated('reason'), $request->user(), $request->validated('mode', 'live'));

        return (new FeeEntryResource($entry))->response()->setStatusCode(201);
    }

    public function policy(PlatformSettings $settings): JsonResponse
    {
        return response()->json(['data' => $this->presentPolicy($settings->billingPolicy())]);
    }

    public function updatePolicy(BillingPolicyRequest $request, PlatformSettings $settings): JsonResponse
    {
        $data = $request->validated();
        $settings->set(PlatformSettings::BILLING_POLICY, [
            'cycle' => $data['cycle'],
            'due_days' => (int) $data['due_days'],
            'minimum_units' => (string) Usdt::toUnits($data['minimum']),
            'reminder_offsets_days' => array_map('intval', $data['reminder_offsets_days']),
            'suspension_enabled' => (bool) $data['suspension_enabled'],
            'suspension_after_days' => (int) $data['suspension_after_days'],
        ], $request->user(), $data['reason']);

        return response()->json(['data' => $this->presentPolicy($settings->billingPolicy())]);
    }

    public function collectionAddress(Request $request, PlatformSettings $settings): JsonResponse
    {
        $data = $request->validate([
            'address' => ['required', 'string'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        try {
            $settings->set(PlatformSettings::FEE_COLLECTION_ADDRESS, trim($data['address']), $request->user(), $data['reason']);
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage(), 'errors' => ['address' => [$e->getMessage()]]], 422);
        }

        return response()->json(['data' => ['address' => $settings->get(PlatformSettings::FEE_COLLECTION_ADDRESS)]]);
    }

    private function presentPolicy(array $policy): array
    {
        return ['minimum' => Usdt::json($policy['minimum_units'])] + $policy;
    }
}

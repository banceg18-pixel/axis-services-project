<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Admin\MerchantStatusService;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReasonRequest;
use App\Models\AuditLog;
use App\Models\Business;
use App\Models\BusinessMember;
use App\Models\Invoice;
use App\Models\PaymentRequest;
use App\Models\Settlement;
use App\Models\WalletAddress;
use App\Support\Money\Usdt;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class MerchantController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:active,suspended,closed'],
        ]);

        $query = Business::query()
            ->withCount(['paymentRequests', 'walletAddresses'])
            ->when($request->string('search')->trim()->value(), function ($q, $search) {
                $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $search).'%';
                $q->where(fn ($w) => $w->where('name', 'ilike', $like)
                    ->orWhere('billing_email', 'ilike', $like)
                    ->orWhere('id', $search)
                    ->orWhereHas('users', fn ($u) => $u->where('email', 'ilike', $like)));
            })
            ->when($request->input('status'), fn ($q, $status) => $q->where('status', $status))
            ->latest();

        $page = $query->paginate(25);

        return response()->json([
            'data' => collect($page->items())->map(fn (Business $b) => [
                'id' => $b->id,
                'name' => $b->name,
                'website' => $b->website,
                'billing_email' => $b->billing_email,
                'status' => $b->status,
                'payment_requests_count' => $b->payment_requests_count,
                'wallet_addresses_count' => $b->wallet_addresses_count,
                'created_at' => $b->created_at?->toIso8601String(),
            ]),
            'meta' => ['current_page' => $page->currentPage(), 'last_page' => $page->lastPage(), 'total' => $page->total()],
        ]);
    }

    public function show(string $id): JsonResponse
    {
        $business = Business::findOrFail($id);
        $members = BusinessMember::with('user:id,name,email,email_verified_at')->where('business_id', $business->id)->get();

        $payments = PaymentRequest::where('business_id', $business->id)
            ->selectRaw('mode, status, count(*) as count, coalesce(sum(amount_received), 0) as received')
            ->groupBy('mode', 'status')->get()
            ->map(fn ($r) => ['mode' => $r->mode, 'status' => $r->status->value, 'count' => (int) $r->count, 'received' => Usdt::json(explode('.', (string) $r->received)[0])]);

        return response()->json(['data' => [
            'id' => $business->id,
            'name' => $business->name,
            'legal_name' => $business->legal_name,
            'website' => $business->website,
            'country' => $business->country,
            'billing_email' => $business->billing_email,
            'status' => $business->status,
            'suspended_reason' => $business->suspended_reason,
            'suspended_at' => $business->suspended_at?->toIso8601String(),
            'created_at' => $business->created_at?->toIso8601String(),
            'members' => $members->map(fn (BusinessMember $m) => [
                'id' => $m->user->id, 'name' => $m->user->name, 'email' => $m->user->email, 'role' => $m->role,
                'email_verified' => $m->user->email_verified_at !== null,
            ]),
            'wallet_addresses' => WalletAddress::where('business_id', $business->id)->latest()->get()->map(fn ($w) => [
                'id' => $w->id, 'address' => $w->address, 'label' => $w->label, 'is_primary' => $w->is_primary,
                'verification_status' => $w->verification_status, 'archived_at' => $w->archived_at?->toIso8601String(),
            ]),
            'payment_activity' => $payments,
            'invoices' => Invoice::where('business_id', $business->id)->latest('period_end')->limit(24)->get()->map(fn ($i) => [
                'id' => $i->id, 'number' => $i->number, 'status' => $i->status->value,
                'period_start' => $i->period_start?->toDateString(), 'period_end' => $i->period_end?->toDateString(),
                'total' => Usdt::json($i->total), 'amount_paid' => Usdt::json($i->amount_paid), 'due_at' => $i->due_at?->toIso8601String(),
            ]),
            'settlements' => Settlement::where('business_id', $business->id)->latest()->limit(24)->get()->map(fn ($s) => [
                'id' => $s->id, 'tx_hash' => $s->submitted_tx_hash, 'status' => $s->status, 'mode' => $s->mode,
                'amount' => Usdt::json($s->amount), 'verified_at' => $s->verified_at?->toIso8601String(),
            ]),
            'audit' => AuditLog::where('business_id', $business->id)->latest('created_at')->limit(50)->get()
                ->map(fn ($a) => ['id' => $a->id, 'action' => $a->action, 'actor_type' => $a->actor_type, 'actor_id' => $a->actor_id, 'reason' => $a->reason, 'created_at' => $a->created_at?->toIso8601String()]),
        ]]);
    }

    public function suspend(ReasonRequest $request, string $id, MerchantStatusService $service): JsonResponse
    {
        $business = Business::findOrFail($id);
        abort_if($business->status === 'suspended', 409, 'Ce commerçant est déjà suspendu.');
        $service->suspend($business, $request->user(), $request->validated('reason'));

        return response()->json(['data' => ['id' => $business->id, 'status' => $business->status]]);
    }

    public function reactivate(ReasonRequest $request, string $id, MerchantStatusService $service): JsonResponse
    {
        $business = Business::findOrFail($id);
        abort_if($business->status !== 'suspended', 409, 'Ce commerçant n\'est pas suspendu.');
        $service->reactivate($business, $request->user(), $request->validated('reason'));

        return response()->json(['data' => ['id' => $business->id, 'status' => $business->status]]);
    }
}

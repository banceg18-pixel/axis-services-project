<?php

namespace App\Http\Controllers\Account;

use App\Domain\Audit\AuditLogger;
use App\Domain\Business\OnboardingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Account\UpdateBusinessRequest;
use App\Http\Resources\Account\BusinessResource;
use App\Support\CurrentBusiness;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BusinessController extends Controller
{
    public function __construct(private readonly CurrentBusiness $context) {}

    public function show(): BusinessResource
    {
        return new BusinessResource($this->context->business());
    }

    public function update(UpdateBusinessRequest $request, AuditLogger $audit): BusinessResource
    {
        $business = $this->context->business();
        $before = $business->only(array_keys($request->validated()));

        $business->update($request->validated());
        $audit->record('business.updated', $business, businessId: $business->id, before: $before, after: $request->validated());

        return new BusinessResource($business);
    }

    public function onboarding(Request $request, OnboardingStatus $status): JsonResponse
    {
        return response()->json(['data' => $status->for($this->context->business(), $request->user())]);
    }

    public function completeOnboarding(Request $request, OnboardingStatus $status): JsonResponse
    {
        $business = $status->complete($this->context->business(), $request->user());

        return response()->json(['data' => $status->for($business, $request->user())]);
    }
}

<?php

namespace App\Jobs\Billing;

use App\Domain\Billing\DunningService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

final class RunDunning implements ShouldQueue
{
    use Queueable;

    public function handle(DunningService $dunning): void
    {
        $dunning->run();
    }
}

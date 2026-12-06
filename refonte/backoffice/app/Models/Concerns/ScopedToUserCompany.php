<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;

/** Un utilisateur rattaché à une société ne voit que les données de celle-ci. */
trait ScopedToUserCompany
{
    protected static function bootScopedToUserCompany(): void
    {
        static::addGlobalScope('user_company', function (Builder $query) {
            if ($companyId = auth()->user()?->company_profile_id) {
                $query->where($query->getModel()->getTable().'.company_profile_id', $companyId);
            }
        });
    }
}

<?php

namespace App\Domain\Developer;

use App\Models\BusinessMember;
use App\Support\CurrentBusiness;

/** Accès aux outils développeurs dans l'espace commerçant : propriétaire, administrateur ou développeur. */
final class MemberGate
{
    public const DEVELOPER_ROLES = ['owner', 'admin', 'developer'];

    public static function ensureDeveloper(CurrentBusiness $context): void
    {
        $role = BusinessMember::where('business_id', $context->business()->id)
            ->where('user_id', $context->user?->id)
            ->value('role');

        if (! in_array($role, self::DEVELOPER_ROLES, true)) {
            throw ApiException::permission('insufficient_role', 'Votre rôle dans l\'entreprise ne permet pas de gérer les outils développeurs.');
        }
    }
}

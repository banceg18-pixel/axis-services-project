<?php

namespace App\Enums;

/** Permissions de la console d'administration (moindre privilège). Rôles : database/seeders/AdminRoleSeeder. */
enum AdminPermission: string
{
    case ViewDashboard = 'dashboard.view';
    case ViewMerchants = 'merchants.view';
    case ManageMerchants = 'merchants.manage';      // suspension, réactivation
    case ViewPayments = 'payments.view';
    case ReconcilePayments = 'payments.reconcile';  // rapprochement manuel, corrections de statut
    case ViewFinance = 'finance.view';
    case ManageFinance = 'finance.manage';          // factures, règlements, ajustements
    case ManageFeeRules = 'fees.manage';            // taux, cycles, relances, suspension
    case ManagePlatformSettings = 'settings.manage'; // adresses Kassa, politiques
    case ManageStaff = 'staff.manage';
    case ViewAudit = 'audit.view';

    /** @return array<string, array{name: string, permissions: list<string>}> */
    public static function roles(): array
    {
        $all = fn (self ...$p) => array_map(fn (self $x) => $x->value, $p);

        return [
            'super_admin' => ['name' => 'Super administrateur', 'permissions' => ['*']],
            'operations' => ['name' => 'Opérations', 'permissions' => $all(self::ViewDashboard, self::ViewMerchants, self::ManageMerchants, self::ViewPayments, self::ReconcilePayments, self::ViewAudit)],
            'finance' => ['name' => 'Finance', 'permissions' => $all(self::ViewDashboard, self::ViewMerchants, self::ViewPayments, self::ViewFinance, self::ManageFinance, self::ManageFeeRules, self::ViewAudit)],
            'support' => ['name' => 'Support', 'permissions' => $all(self::ViewDashboard, self::ViewMerchants, self::ViewPayments, self::ViewFinance)],
            'read_only' => ['name' => 'Lecture seule', 'permissions' => $all(self::ViewDashboard, self::ViewMerchants, self::ViewPayments, self::ViewFinance, self::ViewAudit)],
        ];
    }
}

<?php

namespace App\Enums;

enum InvoiceStatus: string
{
    case Draft = 'draft';
    case Issued = 'issued';
    case PartiallyPaid = 'partially_paid';
    case Paid = 'paid';
    case Overdue = 'overdue';
    case Cancelled = 'cancelled';
    case Disputed = 'disputed';

    /** @return list<self> */
    public static function open(): array
    {
        return [self::Issued, self::PartiallyPaid, self::Overdue];
    }
}

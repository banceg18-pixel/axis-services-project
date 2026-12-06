import { usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';

/** Logo de la société active ; à défaut, le logo Simon Transit. */
export default function BrandLogo({ className }: { className?: string }) {
    const { company } = usePage<SharedData>().props;

    return (
        <img
            src={company?.logo_url ?? '/images/logo-simon-transit.png'}
            alt={company?.name ?? 'Simon Transit'}
            className={cn('w-auto object-contain', className)}
        />
    );
}

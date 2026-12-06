import { useEffect, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export interface FormDialogTarget {
    title: string;
    url: string;
    large?: boolean;
}

const HEADER_HEIGHT = 44;

/** Popup affichant un formulaire Blade dans un cadre, avec le même protocole que partials/form-modal. */
export default function FormDialog({ target, onClose }: { target: FormDialogTarget | null; onClose: () => void }) {
    const [height, setHeight] = useState<number | null>(null);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const receive = (event: MessageEvent) => {
            if (event.origin !== window.location.origin) return;
            if (event.data?.type === 'form-modal:close') onClose();
            if (event.data?.type === 'form-modal:height') setHeight(event.data.height);
        };

        window.addEventListener('message', receive);
        return () => window.removeEventListener('message', receive);
    }, [onClose]);

    useEffect(() => {
        setHeight(null);
        setLoaded(false);
    }, [target]);

    return (
        <Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
            {target && (
                <DialogContent
                    title={target.title}
                    className={cn(target.large ? 'max-w-5xl' : 'max-w-2xl')}
                    onInteractOutside={(event) => event.preventDefault()}
                >
                    <div className="relative">
                        {!loaded && <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">Chargement…</p>}
                        <iframe
                            src={`${target.url}${target.url.includes('?') ? '&' : '?'}embed=1`}
                            title={target.title}
                            className={cn('block w-full', !loaded && 'opacity-0')}
                            style={{ height: height ? `min(${height}px, calc(85vh - ${HEADER_HEIGHT}px))` : '60vh' }}
                            onLoad={() => setLoaded(true)}
                        />
                    </div>
                </DialogContent>
            )}
        </Dialog>
    );
}

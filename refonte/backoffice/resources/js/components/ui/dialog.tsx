import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const Dialog = DialogPrimitive.Root

function DialogContent({
  title,
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { title: string }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-gray-900/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <DialogPrimitive.Content
          data-slot="dialog-content"
          aria-describedby={undefined}
          className={cn("relative w-full overflow-hidden rounded-lg bg-card outline-none", className)}
          {...props}
        >
          <div className="flex items-center justify-between bg-primary px-4 py-2.5 text-primary-foreground">
            <DialogPrimitive.Title className="text-sm font-black tracking-[0.14em] uppercase">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close aria-label="Fermer" className="flex size-7 items-center justify-center rounded-md outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white">
              <XIcon className="size-4" />
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </div>
    </DialogPrimitive.Portal>
  )
}

export { Dialog, DialogContent }

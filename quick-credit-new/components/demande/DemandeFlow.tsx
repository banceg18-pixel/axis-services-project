"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DemandeModal, type DemandeInitial } from "./DemandeModal";

export function DemandeFlow({
  label = "Faire ma demande",
  variant = "primary",
  initial,
  className,
}: {
  label?: string;
  variant?: "primary" | "light" | "outline" | "ghost";
  initial?: DemandeInitial;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)} arrow className={className}>
        {label}
      </Button>
      <DemandeModal open={open} onClose={() => setOpen(false)} initial={initial} />
    </>
  );
}

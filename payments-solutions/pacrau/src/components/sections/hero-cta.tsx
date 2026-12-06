"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HeroCta() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = email.trim() ? `?email=${encodeURIComponent(email.trim())}` : "";
    router.push(`/contact${q}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
    >
      <Input
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="Votre e-mail professionnel"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-label="Adresse e-mail"
        className="h-12 rounded-xl bg-card text-base shadow-sm sm:flex-1"
      />
      <Button type="submit" size="2xl" className="group shrink-0">
        Commencer
        <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
      </Button>
    </form>
  );
}

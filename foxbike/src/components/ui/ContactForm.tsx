"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="rounded-xl bg-emerald-50 p-6 text-sm text-emerald-800">
        Thank you &ndash; your message has been queued. Our team will get back to you shortly.
      </div>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-navy-900">
          Name
          <input
            required
            type="text"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-navy-900"
          />
        </label>
        <label className="text-sm font-semibold text-navy-900">
          Email
          <input
            required
            type="email"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-navy-900"
          />
        </label>
      </div>
      <label className="block text-sm font-semibold text-navy-900">
        Message
        <textarea
          required
          rows={5}
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-navy-900"
        />
      </label>
      <Button type="submit" variant="green">
        Send message
      </Button>
    </form>
  );
}

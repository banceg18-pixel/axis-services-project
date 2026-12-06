"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";

export default function AccountPage() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <>
      <PageHeader title="My account" />
      <div className="mx-auto max-w-md px-4 py-12 sm:px-8">
        <div className="mb-6 flex rounded-full bg-neutral-100 p-1 text-sm font-semibold">
          <button
            className={`flex-1 rounded-full py-2 transition-colors ${mode === "login" ? "bg-white shadow" : "text-navy-700/60"}`}
            onClick={() => setMode("login")}
          >
            Log in
          </button>
          <button
            className={`flex-1 rounded-full py-2 transition-colors ${mode === "register" ? "bg-white shadow" : "text-navy-700/60"}`}
            onClick={() => setMode("register")}
          >
            Register
          </button>
        </div>

        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <label className="block text-sm font-semibold text-navy-900">
            Email
            <input
              type="email"
              required
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-navy-900"
            />
          </label>
          <label className="block text-sm font-semibold text-navy-900">
            Password
            <input
              type="password"
              required
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-navy-900"
            />
          </label>
          <Button type="submit" className="w-full">
            {mode === "login" ? "Log in" : "Create account"}
          </Button>
        </form>
      </div>
    </>
  );
}

"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { ButtonLink } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/money";
import type { Customer } from "@/lib/orders";
import { cn } from "@/lib/utils";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyCustomer: Customer = {
  name: "",
  email: "",
  address: "",
  city: "",
  zip: "",
  country: "United States",
  phone: "",
};

type Errors = Partial<Record<keyof Customer, string>>;

export function CheckoutForm() {
  const { items, ready, subtotal, shipping, total, count } = useCart();
  const router = useRouter();
  const [values, setValues] = useState<Customer>(emptyCustomer);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  // Guard: empty cart → bounce to the cart page.
  useEffect(() => {
    if (ready && items.length === 0) router.replace("/cart");
  }, [ready, items.length, router]);

  if (!ready) return <div className="h-40" aria-hidden="true" />;
  if (items.length === 0) return null;

  const update = (field: keyof Customer, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!values.name.trim()) e.name = "Please enter your full name.";
    if (!values.email.trim()) e.email = "Please enter your email.";
    else if (!EMAIL_RE.test(values.email.trim())) e.email = "Please enter a valid email.";
    if (!values.address.trim()) e.address = "Please enter your address.";
    if (!values.city.trim()) e.city = "Please enter your city.";
    if (!values.zip.trim()) e.zip = "Please enter your ZIP / postcode.";
    if (!values.country.trim()) e.country = "Please enter your country.";
    return e;
  };

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (submitting) return;
    const found = validate();
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // Server resolves prices from the catalogue; we only send slug + qty.
          items: items.map((i) => ({ slug: i.slug, qty: i.qty })),
          customer: values,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setServerError(data?.message ?? "Could not start checkout. Please try again.");
        if (data?.errors) setErrors((e) => ({ ...validate(), ...e }));
        setSubmitting(false);
        return;
      }

      // Redirect the payer to their bank (Bridge-hosted in live mode, local
      // sandbox page otherwise). window.location handles both in-app & external.
      window.location.href = data.redirectUrl as string;
    } catch {
      setServerError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  const inputBase =
    "w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-ink outline-none transition-colors placeholder:text-muted-light focus:border-accent";

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1.4fr_1fr]" data-testid="checkout-form">
      {/* Customer details */}
      <div>
        <h2 className="text-xl font-medium text-ink">Shipping details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Full name" error={errors.name} className="sm:col-span-2">
            <input name="name" value={values.name} onChange={(e) => update("name", e.target.value)} placeholder="Jane Rider" className={cn(inputBase, errors.name ? "border-red-400" : "border-ink/10")} />
          </Field>
          <Field label="Email" error={errors.email}>
            <input name="email" type="email" value={values.email} onChange={(e) => update("email", e.target.value)} placeholder="jane@foxbike.com" className={cn(inputBase, errors.email ? "border-red-400" : "border-ink/10")} />
          </Field>
          <Field label="Phone (optional)">
            <input name="phone" value={values.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+1 555 0100" className={cn(inputBase, "border-ink/10")} />
          </Field>
          <Field label="Address" error={errors.address} className="sm:col-span-2">
            <input name="address" value={values.address} onChange={(e) => update("address", e.target.value)} placeholder="123 Market St" className={cn(inputBase, errors.address ? "border-red-400" : "border-ink/10")} />
          </Field>
          <Field label="City" error={errors.city}>
            <input name="city" value={values.city} onChange={(e) => update("city", e.target.value)} placeholder="New York" className={cn(inputBase, errors.city ? "border-red-400" : "border-ink/10")} />
          </Field>
          <Field label="ZIP / Postcode" error={errors.zip}>
            <input name="zip" value={values.zip} onChange={(e) => update("zip", e.target.value)} placeholder="10001" className={cn(inputBase, errors.zip ? "border-red-400" : "border-ink/10")} />
          </Field>
          <Field label="Country" error={errors.country} className="sm:col-span-2">
            <input name="country" value={values.country} onChange={(e) => update("country", e.target.value)} className={cn(inputBase, errors.country ? "border-red-400" : "border-ink/10")} />
          </Field>
        </div>
        {serverError && <p className="mt-4 text-sm font-medium text-red-600" role="alert" data-testid="checkout-error">{serverError}</p>}
      </div>

      {/* Summary + submit */}
      <aside className="h-fit rounded-card bg-white p-6 shadow-sm lg:sticky lg:top-24">
        <h2 className="text-lg font-medium text-ink">Your order ({count})</h2>
        <ul className="mt-4 space-y-3">
          {items.map((i) => (
            <li key={i.slug} className="flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-paper">
                <Image src={i.image} alt={i.name} fill sizes="48px" className="object-cover" />
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium text-ink">{i.name}</p>
                <p className="text-muted">Qty {i.qty}</p>
              </div>
              <span className="text-sm font-medium text-ink">{formatCurrency(i.unitPrice * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-medium text-ink">{formatCurrency(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="font-medium text-ink">{shipping === 0 ? "Free" : formatCurrency(shipping)}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-2 text-base"><dt className="font-medium text-ink">Total</dt><dd className="font-heading font-semibold text-ink" data-testid="checkout-total">{formatCurrency(total)}</dd></div>
        </dl>
        <button type="submit" disabled={submitting} className="btn-accent mt-6 w-full disabled:opacity-60" data-testid="to-payment">
          {submitting ? "Redirecting to your bank…" : "Pay by bank transfer"}
        </button>
        <p className="mt-3 text-center text-xs text-muted">
          You&rsquo;ll be redirected to your bank to validate an instant SEPA transfer (demo — no real charge).
        </p>
        <ButtonLink href="/cart" variant="light" className="mt-3 w-full">Back to cart</ButtonLink>
      </aside>
    </form>
  );
}

function Field({ label, error, className, children }: { label: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600" data-testid="field-error">{error}</span>}
    </label>
  );
}

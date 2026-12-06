"use client";

import { useState, type FormEvent } from "react";

const fieldClass =
  "w-full bg-transparent border-b border-line pb-3 outline-none focus:border-ink transition-colors placeholder:text-ink/40";

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const nextErrors: Record<string, string> = {};

    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const message = String(form.get("message") || "").trim();

    if (!name) nextErrors.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      nextErrors.email = "Please enter a valid email address.";
    if (!message) nextErrors.message = "Please write a short message.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true);
    }
  }

  if (submitted) {
    return (
      <div className="border-t border-line pt-10">
        <p className="font-black uppercase text-2xl tracking-tight">
          Message sent
        </p>
        <p className="text-muted mt-3">
          Thanks for reaching out — we&rsquo;ll get back to you within one
          business day.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2">
      <div className="grid md:grid-cols-2 gap-x-10 gap-y-8">
        <div>
          <label className="block uppercase text-sm font-semibold mb-3">
            Name
          </label>
          <input name="name" type="text" placeholder="Your name" className={fieldClass} />
          {errors.name && (
            <p className="text-accent text-sm mt-2">{errors.name}</p>
          )}
        </div>
        <div>
          <label className="block uppercase text-sm font-semibold mb-3">
            Email Address
          </label>
          <input
            name="email"
            type="email"
            placeholder="Your email address"
            className={fieldClass}
          />
          {errors.email && (
            <p className="text-accent text-sm mt-2">{errors.email}</p>
          )}
        </div>
        <div>
          <label className="block uppercase text-sm font-semibold mb-3">
            Phone Number
          </label>
          <input
            name="phone"
            type="tel"
            placeholder="Your phone number"
            className={fieldClass}
          />
        </div>
        <div>
          <label className="block uppercase text-sm font-semibold mb-3">
            Project Type
          </label>
          <select name="projectType" defaultValue="" className={fieldClass}>
            <option value="" disabled>
              Select...
            </option>
            <option>UIUX Design</option>
            <option>Web Development</option>
            <option>Digital Marketing</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block uppercase text-sm font-semibold mb-3">
            Project Budget Range
          </label>
          <select name="budget" defaultValue="" className={fieldClass}>
            <option value="" disabled>
              Ex: $2000-5000
            </option>
            <option>$2000-5000</option>
            <option>$6000-10000</option>
            <option>$11000-20000</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block uppercase text-sm font-semibold mb-3">
            Message
          </label>
          <textarea
            name="message"
            rows={4}
            placeholder="Write your project details/message"
            className={fieldClass + " resize-y"}
          />
          {errors.message && (
            <p className="text-accent text-sm mt-2">{errors.message}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="w-full mt-10 rounded-[10px] bg-black text-white py-5 font-semibold hover:bg-accent transition-colors"
      >
        Send message
      </button>
    </form>
  );
}

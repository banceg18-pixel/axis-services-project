"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PrimaryButton } from "@/components/cta";

const schema = z.object({
  firstName: z.string().min(1, "Le prénom est requis"),
  lastName: z.string().min(1, "Le nom est requis"),
  email: z.string().min(1, "L'e-mail professionnel est requis").email("Saisissez un e-mail valide"),
  phone: z.string().min(5, "Le numéro de téléphone est requis"),
  company: z.string().min(1, "L'entreprise est requise"),
  teamSize: z.string().min(1, "Veuillez sélectionner une taille d'équipe"),
  source: z.string().optional(),
  message: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function ContactForm() {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitSuccessful },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      company: "",
      teamSize: "",
      source: "",
      message: "",
    },
  });

  const onSubmit = (_data: FormValues) => {
    // Demo form: no backend is connected, so we only confirm locally.
    // Wire this handler to your API / CRM to deliver the submission.
  };

  if (isSubmitSuccessful) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-brand-green/30 bg-brand-green/5 p-12 text-center">
        <CheckCircle2 className="size-10 text-brand-green" />
        <h3 className="text-[1.3rem] font-medium text-[var(--ink)]">Message bien reçu</h3>
        <p className="max-w-sm text-[0.95rem] text-muted-foreground">
          Merci de nous avoir contactés. Notre équipe répond généralement sous 4 h les jours ouvrés.
        </p>
        <button
          onClick={() => reset()}
          className="text-[0.9rem] font-medium text-brand-blue hover:underline"
        >
          Envoyer un autre message
        </button>
      </div>
    );
  }

  const teamSize = watch("teamSize");
  const source = watch("source");

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-3xl border border-border bg-white p-6 md:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Prénom" htmlFor="firstName" required error={errors.firstName?.message}>
          <Input id="firstName" {...register("firstName")} placeholder="Jean" aria-invalid={!!errors.firstName} />
        </Field>
        <Field label="Nom" htmlFor="lastName" required error={errors.lastName?.message}>
          <Input id="lastName" {...register("lastName")} placeholder="Dupont" aria-invalid={!!errors.lastName} />
        </Field>
        <Field label="E-mail professionnel" htmlFor="email" required error={errors.email?.message}>
          <Input id="email" {...register("email")} type="email" placeholder="jean@entreprise.com" aria-invalid={!!errors.email} />
        </Field>
        <Field label="Téléphone" htmlFor="phone" required error={errors.phone?.message}>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-border px-3 py-2 text-[0.9rem] text-muted-foreground">
              +33
            </span>
            <Input id="phone" {...register("phone")} className="flex-1" placeholder="6 12 34 56 78" aria-invalid={!!errors.phone} />
          </div>
        </Field>
        <Field label="Entreprise" htmlFor="company" required error={errors.company?.message}>
          <Input id="company" {...register("company")} placeholder="Ma Boutique SAS" aria-invalid={!!errors.company} />
        </Field>
        <Field label="Taille de l'équipe" htmlFor="teamSize" required error={errors.teamSize?.message}>
          <Select value={teamSize} onValueChange={(v) => setValue("teamSize", v ?? "", { shouldValidate: true })}>
            <SelectTrigger id="teamSize" className="w-full" aria-invalid={!!errors.teamSize}>
              <SelectValue placeholder="Sélectionnez..." />
            </SelectTrigger>
            <SelectContent>
              {["1-20", "20-100", "100-500", "500-1000", "1000+"].map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      <div className="mt-5">
        <Field label="How did you hear about us?" htmlFor="source">
          <Select value={source} onValueChange={(v) => setValue("source", v ?? "")}>
            <SelectTrigger id="source" className="w-full">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {["Search Engine", "Recommendation", "Social Media", "Event", "Other"].map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      <div className="mt-5">
        <Field label="How can we help?" htmlFor="message">
          <Textarea id="message" {...register("message")} rows={4} placeholder="Tell us a little about what you're looking for..." />
        </Field>
      </div>

      <div className="mt-6">
        <PrimaryButton type="submit" className="w-full justify-center">
          Send message
        </PrimaryButton>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  required,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor} className="text-[0.85rem] text-[var(--ink)]">
        {label} {required ? <span className="text-brand-red">*</span> : null}
      </Label>
      {children}
      {error ? <p className="text-[0.78rem] text-brand-red">{error}</p> : null}
    </div>
  );
}

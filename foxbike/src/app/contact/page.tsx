import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/ui/ContactForm";
import { Phone, Mail, Clock } from "lucide-react";

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact us" subtitle="We're happy to help with any question about our bikes." />
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-12 px-4 py-12 sm:px-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <Phone className="mt-1 h-5 w-5 text-teal-700" />
            <div>
              <p className="font-bold text-navy-900">089 125 01 01 01</p>
              <p className="text-sm text-navy-700/60">
                Mon.&ndash;Fri. 10:00&ndash;12:00, 14:00&ndash;17:00
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="mt-1 h-5 w-5 text-teal-700" />
            <p className="text-sm text-navy-700/80">info@foxbike.de</p>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-1 h-5 w-5 text-teal-700" />
            <p className="text-sm text-navy-700/80">
              Store opening hours vary by location &ndash; see <Link href="/stores" className="underline">Local Stores</Link>.
            </p>
          </div>
        </div>
        <ContactForm />
      </div>
    </>
  );
}

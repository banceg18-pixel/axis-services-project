import Image from "next/image";
import Reveal from "./Reveal";
import type { Testimonial } from "@/data/content";

export default function TestimonialCard({
  testimonial,
  delay = 0,
}: {
  testimonial: Testimonial;
  delay?: number;
}) {
  if (testimonial.variant === "photo" && testimonial.photo) {
    return (
      <Reveal delay={delay} y={-40}>
        <div className="relative rounded-[10px] overflow-hidden min-h-[360px] flex flex-col justify-end p-8">
          <Image
            src={testimonial.photo}
            alt={testimonial.name}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover -z-10"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent -z-10" />
          <p className="text-white text-lg leading-snug">
            “{testimonial.quote}”
          </p>
          <div className="mt-5">
            <p className="text-white font-semibold">{testimonial.name}</p>
            <p className="text-white/70 text-sm">{testimonial.role}</p>
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal delay={delay}>
      <div className="rounded-[10px] bg-mist p-8 h-full">
        <svg width="36" height="29" viewBox="0 0 36 29" className="mb-6">
          <path
            d="M0 29V17.4C0 12.1 1.3 7.9 3.9 4.8 6.5 1.6 10.2 0 15 0v6.5c-2.4.3-4.2 1.2-5.4 2.7-1.2 1.5-1.8 3.3-1.8 5.4h6.7V29H0zm18.5 0V17.4c0-5.3 1.3-9.5 3.9-12.6C25 1.6 28.7 0 33.5 0V6.5c-2.4.3-4.2 1.2-5.4 2.7-1.2 1.5-1.8 3.3-1.8 5.4H33V29H18.5z"
            fill="currentColor"
          />
        </svg>
        <p className="text-ink text-lg leading-snug">
          “{testimonial.quote}”
        </p>
        <div className="flex items-center gap-3 mt-6">
          {testimonial.photo && (
            <div className="relative h-11 w-11 rounded-full overflow-hidden shrink-0">
              <Image
                src={testimonial.photo}
                alt={testimonial.name}
                fill
                className="object-cover"
              />
            </div>
          )}
          <div>
            <p className="font-semibold">{testimonial.name}</p>
            <p className="text-muted text-sm">{testimonial.role}</p>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

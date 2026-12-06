import Image from "next/image";
import Link from "next/link";

const cards = [
  {
    title: "Gravel riding",
    subtitle: "Discover new roads",
    href: "/road-gravel-bike",
    image: "/images/hero/cube-agree-slide.png",
  },
  {
    title: "Ordering a bike from abroad",
    subtitle: "All you need to know about the shipping",
    href: "/shipping",
    image: "/images/products/shipping-thumb.jpg",
  },
  {
    title: "The speed coming from the south",
    subtitle: "Orbea MTBs, road and gravel bikes",
    href: "/brands",
    image: "/images/products/orbea-thumb.jpg",
  },
];

export function EditorialCards() {
  return (
    <section className="py-12">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-5 px-4 sm:grid-cols-3 sm:px-8">
        {cards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="group relative flex aspect-[4/5] items-end overflow-hidden rounded-2xl bg-navy-900"
          >
            <Image
              src={card.image}
              alt={card.title}
              fill
              sizes="(min-width: 640px) 33vw, 100vw"
              className="object-cover opacity-70 transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            <div className="relative z-10 p-6 text-white">
              <p className="text-xl font-extrabold leading-tight">{card.title}</p>
              <p className="mt-1 text-sm text-white/80">{card.subtitle}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/**
 * Site-wide content — single source of truth for all static copy.
 *
 * All static copy for the FoxBike site. Functional data (prices, specs) lives
 * in data/products.ts.
 *
 * Content quirks and intentional fixes are flagged inline.
 */

export const brand = {
  name: "FoxBike",
  email: "hello@foxbike.com",
  phone: "+92 123 456 78",
  location: "New York, USA",
  // Google Maps link copied from the reference footer.
  mapHref:
    "https://www.google.com/maps/place/New+York,+NY,+USA/@40.6904253,-74.4039209,148438m/data=!3m1!1e3",
  tagline:
    "Premium bikes, expert gear, and everything you need to fuel your next ride with confidence and style.",
};

export interface NavItem {
  label: string;
  href: string;
}

/**
 * Primary navigation. About / Benefit / Ride are in-page anchors on the
 * home route; Product and Contact are standalone routes.
 * (Reference anchor "#benifit" is corrected to "#benefit".)
 */
export const nav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Benefit", href: "/#benefit" },
  { label: "Ride", href: "/#ride" },
  { label: "Product", href: "/product" },
];

export const hero = {
  title: "Built for Speed, Designed for Premium Comfort",
  subtitle:
    "Find the perfect cycle for your lifestyle. Whether commuting or adventure riding, FoxBike has the ideal ride for you.",
  primaryCta: { label: "Buy Now", href: "/contact" },
  // Reference links "Explore Cycles" back to the home route.
  secondaryCta: { label: "Explore Cycles", href: "/" },
  card: {
    title: "Modern Rider Kit Pro",
    text: "Cycling gear for speed, performance, and endurance.",
    image: "/assets/images/hero/hero-kit-pro.png",
  },
  bigText: "FOX BIKE",
  video: "/assets/videos/hero-cycling.mp4",
  poster: "/assets/images/hero/hero-poster.png",
};

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

export const about = {
  eyebrow: "About",
  title: "Driven by Quality, Inspired by Riders",
  text: "FoxBike delivers high-quality bicycles for smooth, comfortable, and stylish rides.",
  cta: { label: "Contact Us", href: "/contact" },
  image: "/assets/images/about/about-rider.png",
  stats: [
    { value: 200, suffix: "+", label: "Bikes Sold" },
    { value: 98, suffix: "%", label: "Customer Satisfaction" },
    { value: 150, suffix: "+", label: "Premium Cycles" },
    { value: 80, suffix: "+", label: "Expert Team" },
  ] as Stat[],
};

export interface BenefitCard {
  title: string;
  description: string;
  image: string;
}

export const benefit = {
  eyebrow: "Benefit",
  title: "Designed for Comfort & Performance",
  subtitle:
    "Discover the advantages that make every ride smoother, safer, and more enjoyable.",
  cards: [
    {
      title: "Premium Quality Bikes",
      description:
        "We offer durable, high-quality bicycles for long-lasting performance, safety, riding comfort, and reliability.",
      image: "/assets/images/benefit/benefit-1.png",
    },
    {
      title: "Comfort on Every Ride",
      description:
        "Enjoy every journey with bikes designed for maximum comfort, balance, lasting stability, and effortless riding.",
      image: "/assets/images/benefit/benefit-2.png",
    },
    {
      title: "Reliable Support",
      description:
        "Get trusted support and maintenance guidance to keep your ride in perfect condition and performance.",
      image: "/assets/images/products/stormpeak-pro.png",
    },
  ] as BenefitCard[],
};

export const ride = {
  eyebrow: "Ride",
  title: "Start Your Ride Today with FoxBike",
  subtitle:
    "Explore smooth and comfortable rides designed for every journey and adventure.",
  video: "/assets/videos/ride-showcase.mp4",
  poster: "/assets/images/benefit/benefit-1.png",
};

export const productsSection = {
  eyebrow: "Product",
  title: "Explore Our Premium Bikes",
  subtitle:
    "Discover high-performance bicycles for every adventure and journey ahead.",
  cta: { label: "View Product", href: "/product" },
};

export const upgrade = {
  eyebrow: "Upgrade",
  title: "Enhance Every Journey with FoxBike",
  subtitle:
    "Discover modern cycles designed for comfort, speed, and control every ride now.",
  // Coverflow image slider — navigated with the prev/next arrow controls.
  slides: [
    "/assets/images/upgrade/upgrade-main.png",
    "/assets/images/upgrade/upgrade-wide.png",
    "/assets/images/upgrade/upgrade-sm-1.png",
    "/assets/images/upgrade/upgrade-sm-2.png",
  ],
};

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  rating: number;
  avatar: string;
}

export const testimonialSection = {
  eyebrow: "Testimonial",
  title: "Loved by Cyclists Everywhere Worldwide",
  subtitle:
    "Hear from our happy customers who enjoy every ride with FoxBike cycles today.",
  // The reference ships a single testimonial duplicated across 4 slider
  // slides (same quote/name, different portraits). Reproduced faithfully.
  items: [
    { quote: "I have been using FoxBike cycles for my daily office commute and the experience has been outstanding. The ride is extremely smooth, comfortable, and reliable even on rough city roads. It has truly made my daily travel easier and more enjoyable.", name: "James Carter", role: "Daily Commuter", rating: 4, avatar: "/assets/images/testimonial/person-1.png" },
    { quote: "I have been using FoxBike cycles for my daily office commute and the experience has been outstanding. The ride is extremely smooth, comfortable, and reliable even on rough city roads. It has truly made my daily travel easier and more enjoyable.", name: "James Carter", role: "Daily Commuter", rating: 4, avatar: "/assets/images/testimonial/person-2.png" },
    { quote: "I have been using FoxBike cycles for my daily office commute and the experience has been outstanding. The ride is extremely smooth, comfortable, and reliable even on rough city roads. It has truly made my daily travel easier and more enjoyable.", name: "James Carter", role: "Daily Commuter", rating: 4, avatar: "/assets/images/testimonial/person-3.png" },
    { quote: "I have been using FoxBike cycles for my daily office commute and the experience has been outstanding. The ride is extremely smooth, comfortable, and reliable even on rough city roads. It has truly made my daily travel easier and more enjoyable.", name: "James Carter", role: "Daily Commuter", rating: 4, avatar: "/assets/images/testimonial/person-4.png" },
  ] as Testimonial[],
};

export interface Faq {
  question: string;
  answer: string;
}

export const faqSection = {
  eyebrow: "FAQ,s",
  title: "Frequently Asked Questions",
  subtitle:
    "Get quick answers about FoxBike bikes and support. Our team is available for help.",
  items: [
    { question: "What types of cycles does FoxBike offer?", answer: "FoxBike offers city, mountain, and hybrid cycles designed for comfort, durability, and smooth everyday riding experience." },
    { question: "Are FoxBike cycles suitable for daily commuting use?", answer: "Yes, all FoxBike cycles are built for daily commuting with lightweight frames, strong build quality, and easy handling." },
    { question: "Do you provide warranty on all FoxBike cycles?", answer: "Yes, we provide warranty on all cycles to ensure quality, reliability, and complete customer satisfaction after purchase." },
    { question: "Can beginners easily use FoxBike cycles?", answer: "Absolutely, our cycles are beginner-friendly with simple controls, balanced design, and very comfortable riding posture." },
    { question: "Are FoxBike cycles good for long-distance riding?", answer: "Yes, they are designed for long rides with smooth performance, strong grip, and comfortable seating for endurance travel." },
    { question: "Do you offer delivery service for FoxBike cycles?", answer: "Yes, we offer fast and secure delivery service to ensure your cycle reaches you safely and on time anywhere." },
  ] as Faq[],
};

export const cta = {
  title: "Don't Wait — Start Riding Now",
  subtitle:
    "Discover premium cycles designed for comfort, speed, and everyday adventure.",
  button: { label: "Shop Now", href: "/contact" },
  background: "/assets/images/products/stormpeak-pro.png",
};

export const footer = {
  tagline: brand.tagline,
  columns: [
    {
      title: "All Pages",
      links: [
        { label: "Home", href: "/" },
        { label: "Product", href: "/product" },
        { label: "Product Detail", href: "/product/velocity-x-cycle" },
        { label: "Contact", href: "/contact" },
        { label: "404", href: "/404" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Legal Notice", href: "/legal/legal-notice" },
        { label: "Privacy Policy", href: "/legal/privacy" },
        { label: "Terms & Conditions", href: "/legal/terms" },
      ],
    },
  ],
  bigText: "FOX BIKE",
  copyright: "Copyright @ 2026 FoxBike",
  credit: "Built with Next.js",
};

/* ---------------------------------------------------------------- */
/* Route-specific content                                            */
/* ---------------------------------------------------------------- */

export const productPage = {
  hero: {
    eyebrow: "Product",
    title: "Your Next Ride Starts Here",
    subtitle: "Browse modern cycles for comfort and performance today.",
  },
  // NOTE: the reference /product page contains a leftover real-estate
  // placeholder paragraph in this band ("Premium properties for smart real
  // buyers… dream homes"). It is an obvious template error, so FoxBike uses
  // coherent cycling copy here. The reference quirk is logged in
  // docs/reference-audit/limitations.md.
  ride: {
    eyebrow: "Ride",
    title: "Premium cycles for smart modern riders",
    subtitle:
      "We present top cycles helping riders find and secure their perfect ride easily.",
  },
};

export const contactPage = {
  // Reference label reads "Conatct us" (typo); corrected here.
  eyebrow: "Contact us",
  title: "Get in Touch with FoxBike Today.",
  subtitle:
    "We're here to help you choose the perfect cycle and answer your questions anytime.",
  form: {
    namePlaceholder: "Jane Smith",
    emailPlaceholder: "jane@foxbike.com",
    // Reference label reads "Choose your bycyle" (typo); corrected here.
    selectLabel: "Choose your bicycle",
    selectPlaceholder: "Select…",
    messagePlaceholder: "Type your message…",
    submitLabel: "Submit",
  },
};

export const notFound = {
  code: "404",
  title: "Sorry, we cannot find this page",
  subtitle: "The page you are looking for doesn't exist or has been moved.",
  cta: { label: "Back to home", href: "/" },
};

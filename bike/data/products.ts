/**
 * Product catalogue — single source of truth.
 *
 * Product catalogue for the FoxBike store: names, categories, prices, ratings,
 * descriptions and feature lists. Functional data (specs, prices, availability)
 * is kept stable; brand-identity strings use FoxBike.
 *
 * Content quirks are flagged inline.
 */

export interface ProductFeature {
  title: string;
  description: string;
}

export interface Product {
  slug: string;
  name: string;
  /** Cycle type / category label, e.g. "Road Cycle". */
  category: string;
  /** Price exactly as displayed on the reference (formatting preserved). */
  price: string;
  /** Numeric value for sorting/derivation only. */
  priceValue: number;
  /** Rating string exactly as displayed (format is inconsistent on the reference). */
  rating: string;
  shortDescription: string;
  content: string[];
  features: ProductFeature[];
  /** Primary image (card + gallery slide 1). */
  image: string;
  /** Gallery images shown on the detail page. */
  gallery: string[];
  /** Whether the product appears in the home "Explore Our Premium Bikes" strip. */
  featured: boolean;
}

const DETAIL_SECONDARY = "/assets/images/products/detail-secondary.png";

export const products: Product[] = [
  {
    slug: "velocity-x-cycle",
    name: "Velocity X Cycle",
    category: "Road Cycle",
    price: "$899",
    priceValue: 899,
    rating: "(4.45)",
    shortDescription:
      "Premium performance cycle designed for modern riders who want speed, comfort, and style in every ride.",
    content: [
      "The Velocity X Cycle is built for riders who value comfort, durability, and modern design. With its lightweight aluminum frame, smooth gear shifting, and powerful braking system, this cycle delivers a stable and enjoyable riding experience on both city roads and rough paths.",
      "Designed with premium materials and advanced engineering, the Velocity X Cycle offers the perfect balance of speed and control. Whether you're commuting, exercising, or exploring new trails, this cycle helps you ride with confidence and style.",
    ],
    features: [
      { title: "Carbon Alloy Frame", description: "Built with a lightweight and durable carbon alloy frame for enhanced strength, speed, and riding efficiency." },
      { title: "27-Speed Gear System", description: "Provides smooth and precise gear shifting for optimal performance on climbs, descents, and flat roads." },
      { title: "Hydraulic Disc Brakes", description: "Delivers reliable stopping power and superior control in both dry and wet riding conditions." },
      { title: "Heavy-Duty Suspension", description: "Absorbs shocks and rough impacts to ensure a smoother and more comfortable riding experience." },
      { title: "Off-Road Performance Tires", description: "High-grip tires offer excellent traction and stability on trails, gravel paths, and uneven terrain." },
      { title: "Racing Style Design", description: "Features a sleek, aerodynamic look inspired by professional racing bikes for a modern appearance." },
    ],
    image: "/assets/images/products/velocity-x-cycle.png",
    gallery: ["/assets/images/products/velocity-x-cycle.png", DETAIL_SECONDARY],
    featured: true,
  },
  {
    slug: "trailnova-x",
    name: "TrailNova X",
    category: "Mountain Cycle",
    price: "$949",
    priceValue: 949,
    rating: "(800)",
    shortDescription:
      "A stylish and high-performance cycle built for adventure, fitness, and smooth daily riding.",
    content: [
      "TrailNova X is designed for riders who enjoy both adventure and comfort. Built with a premium lightweight alloy frame, this cycle delivers excellent durability without compromising speed and handling. Its modern geometry and smooth riding position make every journey comfortable, whether you are riding through busy city streets or rough outdoor trails.",
      "The advanced suspension system absorbs shocks effectively, allowing riders to maintain better control on uneven roads and mountain paths. Equipped with a powerful 24-speed gear system, TrailNova X ensures smooth shifting and reliable performance during climbs, descents, and long-distance rides.",
    ],
    features: [
      { title: "Lightweight Aluminum Alloy Frame", description: "Crafted with a lightweight and durable aluminum alloy frame for enhanced strength, agility, and riding comfort." },
      { title: "Smooth Multi-Speed Gear System", description: "Delivers seamless gear shifting for efficient performance across city roads, hills, and outdoor trails." },
      { title: "Reliable Disc Brake System", description: "Provides consistent braking power and improved control for a safer riding experience." },
      { title: "Front Shock-Absorbing Suspension", description: "Reduces impacts from rough terrain, ensuring a smoother and more comfortable ride." },
      { title: "High-Traction Off-Road Tires", description: "Offers superior grip and stability on a variety of surfaces, from paved roads to rugged trails." },
      { title: "Modern Adventure Design", description: "Combines sporty styling with a durable build, making it ideal for both daily rides and outdoor exploration." },
    ],
    image: "/assets/images/products/trailnova-x.png",
    gallery: ["/assets/images/products/trailnova-x.png", DETAIL_SECONDARY],
    featured: true,
  },
  {
    slug: "urbanride-elite",
    name: "UrbanRide Elite",
    category: "City Cycle",
    price: "$799",
    priceValue: 799,
    rating: "(1200)",
    shortDescription:
      "Modern city cycle crafted for comfort, daily commuting, and premium urban riding experience.",
    content: [
      "UrbanRide Elite is created for modern riders who want comfort, style, and reliable performance in their daily rides. Its lightweight aluminum frame and balanced structure provide effortless handling, making it ideal for city commuting, fitness cycling, and weekend rides.",
      "The cycle features a smooth 21-speed gear system that allows riders to switch effortlessly between different riding conditions. From crowded urban roads to open cycling tracks, UrbanRide Elite delivers a stable and enjoyable riding experience. The dual disc braking system ensures quick stopping power and enhanced safety during fast rides or sudden traffic situations.",
    ],
    features: [
      { title: "Lightweight Urban Alloy Frame", description: "Built with a lightweight and durable alloy frame for smooth handling and long-lasting performance." },
      { title: "Smooth Multi-Speed Drivetrain", description: "Provides effortless gear shifting for comfortable and efficient riding through city streets and urban routes." },
      { title: "Reliable Disc Brakes", description: "Delivers responsive stopping power and enhanced control for a safer commuting experience." },
      { title: "Comfort-Focused Suspension", description: "Helps absorb road vibrations and minor bumps, ensuring a smoother and more enjoyable ride." },
      { title: "Ergonomic Sports Saddle", description: "Designed to provide superior comfort and support during both short commutes and longer journeys." },
      { title: "Modern City-Commuter Design", description: "Features a sleek and contemporary design that combines style, comfort, and everyday practicality." },
    ],
    image: "/assets/images/products/urbanride-elite.png",
    gallery: ["/assets/images/products/urbanride-elite.png", DETAIL_SECONDARY],
    featured: true,
  },
  {
    slug: "stormpeak-pro",
    name: "StormPeak Pro",
    category: "Off-Road Cycle",
    price: "$1,099",
    priceValue: 1099,
    rating: "(4.4/5)",
    shortDescription:
      "Powerful off-road cycle engineered for mountain trails, endurance rides, and extreme performance.",
    content: [
      "StormPeak Pro is built for riders who love adventure, endurance, and high-performance cycling. Designed with a strong carbon alloy frame, this cycle provides maximum durability while maintaining a lightweight feel for better speed and control. Its aggressive off-road design makes it suitable for mountain trails, rocky roads, and challenging outdoor terrains.",
      "The advanced suspension system absorbs heavy shocks and vibrations, ensuring a smooth and controlled riding experience even on difficult surfaces. Equipped with a precision 27-speed gear system, StormPeak Pro offers excellent climbing power and efficient performance on steep routes and long-distance rides.",
    ],
    features: [
      { title: "Carbon Alloy Frame", description: "Constructed with a lightweight yet durable carbon alloy frame that enhances strength, stability, and performance." },
      { title: "Hydraulic Disc Brakes", description: "Provides powerful and responsive braking performance for maximum control and safety in all riding conditions." },
      { title: "Advanced Suspension System", description: "Engineered to absorb shocks and rough impacts, delivering a smoother and more comfortable ride on challenging terrain." },
      { title: "High-Performance Gear Drivetrain", description: "Ensures precise and efficient gear shifting for optimal performance across climbs, descents, and flat trails." },
      { title: "Off-Road Performance Tires", description: "Features high-grip tires that offer exceptional traction, stability, and confidence on rugged surfaces." },
      { title: "Racing-Inspired Mountain Design", description: "Combines an aggressive sporty appearance with a high-stability build, making it ideal for adventure and trail riding." },
    ],
    image: "/assets/images/products/stormpeak-pro.png",
    gallery: ["/assets/images/products/stormpeak-pro.png", DETAIL_SECONDARY],
    featured: false,
  },
  {
    slug: "ridevolt",
    name: "RideVolt",
    category: "Racing Bike",
    price: "$1,044",
    priceValue: 1044,
    rating: "(4.7/5)",
    shortDescription:
      "Powerful bicycle store template crafted for showcasing bikes, accessories, and premium cycling products.",
    content: [
      "RideVolt is designed for cyclists who demand speed, comfort, and reliability on every ride. Built with a lightweight aluminum frame, it delivers the perfect balance of durability and performance, making it ideal for daily commuting, fitness rides, and weekend adventures.",
      "Its responsive handling and aerodynamic design provide smooth control and efficient power transfer, helping riders maintain speed with confidence. Equipped with a precision multi-speed drivetrain and high-performance braking system, RideVolt ensures effortless gear changes and dependable stopping power across a variety of road conditions.",
      "Whether you're exploring new routes, training for longer distances, or enjoying casual rides, RideVolt offers a comfortable, stable, and enjoyable cycling experience built for modern riders.",
    ],
    features: [
      { title: "Lightweight Alloy Frame", description: "Built with a durable and lightweight alloy frame that offers the perfect balance of strength, comfort, and efficiency." },
      { title: "Precision Gear System", description: "Ensures smooth and responsive gear shifting for effortless riding across different terrains and road conditions." },
      { title: "Reliable Disc Brakes", description: "Provides dependable stopping power and enhanced control for a safer and more confident riding experience." },
      { title: "Shock-Absorbing Suspension", description: "Reduces vibrations and absorbs bumps to deliver greater comfort on both city roads and rough paths." },
      { title: "High-Traction Tires", description: "Designed for excellent grip and stability, ensuring smooth handling and improved rider confidence." },
      // Reference leaves this feature without a description; preserved as-is.
      { title: "Modern Aerodynamic Design", description: "" },
    ],
    image: "/assets/images/products/ridevolt.png",
    gallery: ["/assets/images/products/ridevolt.png", DETAIL_SECONDARY],
    featured: false,
  },
  {
    slug: "urbanvolt-x",
    name: "UrbanVolt X",
    category: "Fitness Bike",
    // Reference displays "$10,99" (an apparent typo for $1,099); preserved verbatim.
    price: "$10,99",
    priceValue: 1099,
    rating: "(4.7/5)",
    shortDescription:
      "Built for urban riders seeking speed, comfort, and reliable performance on every journey",
    content: [
      "UrbanVolt X is built for riders who value comfort, efficiency, and modern urban mobility. Designed with a lightweight aluminum frame, this bicycle delivers the perfect balance of durability and agility, making it ideal for daily commutes, city exploration, and fitness rides.",
      "Its streamlined design ensures smooth handling through busy streets, while the ergonomic geometry provides a comfortable riding position for longer journeys. Equipped with a precision 21-speed gear system, UrbanVolt X offers effortless shifting and reliable performance across flat roads, gentle inclines, and everyday urban routes.",
    ],
    features: [
      { title: "Lightweight Urban Alloy Frame", description: "Built with a lightweight and durable alloy frame that delivers agility, comfort, and reliable performance for city riding." },
      { title: "Smooth Multi-Speed Drivetrain", description: "Provides seamless gear transitions for efficient riding through urban streets, bike lanes, and daily commutes." },
      { title: "Responsive Disc Brakes", description: "Ensures reliable stopping power and enhanced rider confidence in various traffic and weather conditions." },
      { title: "Comfort-Enhanced Suspension", description: "Helps absorb road vibrations and minor impacts, creating a smoother and more enjoyable riding experience." },
      { title: "High-Grip Road Tires", description: "Designed to offer superior traction, stability, and control on paved roads and city routes." },
      { title: "Modern Urban Design", description: "Features a sleek, contemporary design with an ergonomic riding position for comfortable commuting and fitness rides." },
    ],
    image: "/assets/images/products/urbanvolt-x.png",
    gallery: ["/assets/images/products/urbanvolt-x.png", DETAIL_SECONDARY],
    featured: false,
  },
];

export const featuredProducts = products.filter((p) => p.featured);

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getAllProductSlugs(): string[] {
  return products.map((p) => p.slug);
}

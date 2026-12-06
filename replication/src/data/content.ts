export const services = [
  {
    name: "UIUX Design",
    description: "Strategic design services crafted to create clarity, consistency, and growth.",
    image: "/images/pgfva58lzcfswEXW2JWh197fGE.png",
    tags: ["User-Centered Design", "Saas & Product", "Usability Focused", "Accessibility First"],
  },
  {
    name: "Web Development",
    description: "Strategic web development for clarity, consistency, growth.",
    image: "/images/zejjPIawUpsqLXCr9QWSMdMbo0.png",
    tags: ["Product Development", "Web Development", "Centered Development", "UX-Led"],
  },
  {
    name: "Mobile App",
    description: "Strategic mobile app development driving clarity and growth.",
    image: "/images/AWdy7hN2hKwIre3V7xrnqilM9YI.png",
    tags: ["Mobile Apps", "Development", "App Development", "Cloud-Enabled"],
  },
  {
    name: "Digital Marketing",
    description: "Strategic digital marketing for clarity and measurable growth.",
    image: "/images/YvMvx8L2sjrKc702UhznarfwW3I.png",
    tags: ["Marketing Services", "Online Marketing", "Digital Growth", "Audience"],
  },
];

export const awards = [
  {
    name: "Best UI/UX Design",
    org: "Awarded Digital Design Excellence · 2024 SaaS",
    description: "Recognized for creating a clean, intuitive user experience that improved.",
    year: "2024",
  },
  {
    name: "Website of the Month",
    org: "Web Creators Collective · 2024 Web Design",
    description: "Awarded for visuals, performance, and storytelling in a modern website.",
    year: "2023",
  },
  {
    name: "Best — Brand Identity",
    org: "Creative Industry Network · 2023 Brand Design",
    description: "Acknowledged for a cohesive and scalable brand identity system.",
    year: "2022",
  },
  {
    name: "Featured Studio",
    org: "Design Inspiration Hub · 2023 Quality over trophies",
    description: "Highlighted as a studio to watch for consistent quality thinking.",
    year: "2021",
  },
];

export const pricingPlans = [
  {
    name: "Starter Plan",
    description:
      "A focused design package for small projects or quick launches. Ideal for validating ideas and getting to market fast.",
    price: "$1,500",
    period: "/ month",
    features: [
      "Landing page or single flow design",
      "Basic brand direction",
      "UI screens or wireframes",
      "Content management system",
      "Responsive design",
    ],
    featured: false,
  },
  {
    name: "Professional Plan",
    description:
      "A comprehensive design package for established businesses. Perfect for companies looking to scale and refine their design.",
    price: "$3,000",
    period: "/ month",
    features: [
      "Multiple page website design",
      "Full brand strategy",
      "High fidelity mockups",
      "Custom coded website",
      "Mobile and desktop optimization",
    ],
    featured: true,
  },
];

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  variant: "photo" | "quote";
  photo?: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "Their team was exceptional at translating our complex needs into a user-friendly design. The final product exceeded our expectations and has improved.",
    name: "Evelyn Reed",
    role: "CEO, Tech Solutions",
    photo: "/images/cTZZNbawF9HukC2qsLx6gz0ObM.png",
    variant: "photo",
  },
  {
    quote:
      "Working with this studio was a game-changer for our company. Their innovative design solutions not only enhanced our brand but also significantly boosted our sales. Highly recommend!",
    name: "Elias Vance",
    role: "NovaTech, Marketing Director",
    variant: "quote",
  },
];

export const teamMembers = [
  { name: "Sophie Tran", role: "Product Manager", photo: "/images/x9YifzbMbSEm7wQaiIRcxa6krU.png" },
  { name: "Liam Chen", role: "Lead Developer", photo: "/images/ND3Ft545g2hTEMGn94TLJQxeiZI.png" },
  { name: "Ava Patel", role: "UX Designer", photo: "/images/XU1Rm8qhhw7YTgodr5CaANUq20.png" },
  { name: "Mason Rodriguez", role: "Data Analyst", photo: "/images/dvIykZ0jvG4TPgr3yi3zCMYtj4.jpg" },
  { name: "Olivia Kim", role: "Project Coordinator", photo: "/images/WKMZeuaWv2iZCMdX0iVfDoGBD40.png" },
  { name: "Noah Smith", role: "Software Engineer", photo: "/images/IdpNCFMFSREWJ6A2YDxvwOUo9s.png" },
];

export const faqs = [
  {
    question: "What services do you offer?",
    answer:
      "We primarily work with startups, founders, and growing teams across saas, fintech, healthtech, and digital products. We also collaborate with established businesses looking to improve their digital experience.",
  },
  {
    question: "What type of clients do you work with?",
    answer:
      "We work with startups, SaaS companies, agencies, and growing businesses that value strong design and thoughtful digital experiences.",
  },
  {
    question: "How long does a typical project take?",
    answer:
      "Most projects take between 2–6 weeks, depending on scope, complexity, and feedback timelines. Smaller engagements can be completed faster.",
  },
  {
    question: "How do we get started?",
    answer:
      "Getting started is simple. Reach out through our contact form with a brief overview of your project, and we’ll schedule a quick call to discuss your goals, scope, and timeline.",
  },
  {
    question: "Do you work with early-stage startups?",
    answer:
      "Yes. We regularly work with early-stage startups and founders, helping them shape their brand, define their product experience.",
  },
];

export const howWeWork = [
  {
    step: "1",
    title: "Discovery & Understanding",
    description:
      "We start by deeply understanding your business, users, and challenges. This includes research, stakeholder discussions, and reviewing existing data.",
  },
  {
    step: "2",
    title: "Strategy & Direction",
    description:
      "Insights from discovery are translated into a practical design strategy. We define priorities, structure user journeys, and align design decisions.",
  },
  {
    step: "3",
    title: "Design & Iteration",
    description:
      "We craft wireframes, interfaces, and visual systems with attention to detail and usability. Design is refined through feedback, testing, and iteration to ensure.",
  },
  {
    step: "4",
    title: "Delivery & Collaboration",
    description:
      "Final designs are documented and handed off for development with clarity. We support teams through implementation and remain available.",
  },
];

export const aboutStats = [
  { value: "113", suffix: "+", label: "Successfully delivered design solutions for startups." },
  { value: "95", suffix: "%", label: "Client satisfaction driven by clear and quality execution." },
  { value: "40", suffix: "%", label: "Improvement in engagement after design optimization." },
  { value: "5", suffix: "+", label: "Years of design experience with a strategy-first approach." },
];

export const homeStats = [
  { value: "117", suffix: "+", label: "Successfully delivered design solutions for startups." },
  { value: "12", suffix: "+", label: "Years of design experience with a strategy-first approach." },
];

export const brandLogos = [
  { name: "Logoipsum", image: "/images/6xkg2puuxPcofmtynYND43MCqI.png" },
  { name: "Logoipsum Academy", image: "/images/RcgbjpHfzyO2xosK4fFmg6RUpWQ.png" },
  { name: "Logo Ipsum", image: "/images/btc9wWnVssRBC5HgX8dQ6ZjvV4.png" },
];

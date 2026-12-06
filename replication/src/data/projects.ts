export type Project = {
  slug: string;
  name: string;
  service: string;
  category: string;
  year: string;
  thumbnail: string;
  hero: string;
  gallery: [string, string];
  fullWidth: string;
  overview: string;
  challenge: string;
  results: string;
  conclusion: string;
};

export const projects: Project[] = [
  {
    slug: "brightloop",
    name: "Brightloop",
    service: "Brand Identity",
    category: "Mobile App",
    year: "2024",
    thumbnail: "/images/kU6MExMpWb3xkZfMnNjynWA0tMM.png",
    hero: "/images/kU6MExMpWb3xkZfMnNjynWA0tMM.png",
    gallery: [
      "/images/TkwjXnShtHQyU61DEoKRaEOedw.png",
      "/images/YtQroU1RfusBB5vtXlkPHyLaSA.png",
    ],
    fullWidth: "/images/xdQ40YtLODpgfF4nGvP4XAQmdoE.jpg",
    overview:
      "Brightloop is a forward-thinking digital platform built to simplify workflows, enhance productivity, and help teams operate smarter and faster. The goal of the project was to create a modern solution that combines intuitive design with powerful functionality, allowing users to manage tasks, collaborate efficiently, and streamline their day-to-day operations. The platform is crafted to deliver clarity, control, and convenience—empowering businesses to stay organized and focused.",
    challenge:
      "The primary challenge was transforming complex workflow management into a simple and enjoyable user experience. The platform needed to remain powerful without feeling overwhelming, ensuring smooth navigation, fast interactions, and clear information hierarchy. Creating a balance between functional depth and visual simplicity was essential to keep users focused and productive.",
    results:
      "The final solution delivered a refined and highly usable platform that improved workflow efficiency and team collaboration. Users experienced faster task management, better organization, and increased engagement. The consistent visual language strengthened brand credibility and positioned Brightloop as a reliable productivity solution.",
    conclusion:
      "Brightloop demonstrates how thoughtful design can enhance productivity and user satisfaction. By aligning usability, performance, and clarity, the project delivered a scalable and future-ready platform that supports efficient collaboration and long-term success. Brightloop is well-positioned to evolve alongside growing team needs.",
  },
  {
    slug: "finoryx",
    name: "Finoryx",
    service: "Startup Landing page",
    category: "Web Development",
    year: "2026",
    thumbnail: "/images/sYjv0x8mKiRH0sfGO97c2jZMDo.png",
    hero: "/images/sYjv0x8mKiRH0sfGO97c2jZMDo.png",
    gallery: [
      "/images/Jiy1SBt5OqzLEk3Moup3m1nn8.jpg",
      "/images/bNVxmFdXXVRRM1mE7sHAo6akn0.jpg",
    ],
    fullWidth: "/images/gVtp8dB2Wd7KBNSDVkb6vBv140w.jpg",
    overview:
      "Finoryx is a modern financial technology platform designed to simplify financial management and decision-making for individuals and businesses. The project focused on creating a secure, intuitive, and trustworthy digital experience that makes complex financial data easy to understand and act on. The overall design direction emphasizes clarity, precision, and confidence.",
    challenge:
      "The key challenge was presenting complex financial information in a way that feels simple, accessible, and reliable. The platform needed to strike a balance between advanced functionality and a clean user interface, while maintaining strict standards for security and trust. Ensuring clarity across dashboards, smooth user flows, and a professional visual identity was essential to meeting user expectations in the fintech space.",
    results:
      "The final solution delivered a streamlined and user-friendly financial platform. An improved information hierarchy and visual clarity made financial insights easier to interpret, thereby increasing user confidence and engagement. The refined experience strengthened brand credibility and provided a solid foundation for scalable growth and future feature expansion.",
    conclusion:
      "Finoryx demonstrates how thoughtful fintech design can transform complex financial processes into intuitive digital experiences. By combining usability, security, and modern visual design, the project delivered a reliable and scalable platform that supports informed financial decisions. Finoryx is well-positioned to grow and adapt in an evolving financial landscape.",
  },
  {
    slug: "cloudvara",
    name: "Cloudvara",
    service: "Edtech Product Design",
    category: "Mobile App",
    year: "2024",
    thumbnail: "/images/lvLCrUN351Wuv8frp3Qq7Fkz77M.png",
    hero: "/images/lvLCrUN351Wuv8frp3Qq7Fkz77M.png",
    gallery: [
      "/images/eavS9OWR5napIXyZe9rmMxtJ3iI.png",
      "/images/x01NxoibGHVlLubmh3WGKX4EM.jpg",
    ],
    fullWidth: "/images/8zXOC9YNAJIQvCSZNSx5VoWXgs.jpg",
    overview:
      "Cloudvara is a modern cloud-based platform designed to help businesses store, manage, and scale their digital infrastructure with confidence. The project focused on creating a reliable, secure, and high-performance cloud solution that simplifies complex operations while maintaining flexibility for growing teams. Cloudvara delivers seamless access, optimized performance, and enterprise-grade reliability through an intuitive and modern interface.",
    challenge:
      "The main challenge was transforming advanced cloud functionality into an interface that feels simple and approachable. The platform needed to communicate trust, ensure high availability, and maintain performance while supporting a wide range of technical users. Creating a balance between powerful tools and intuitive usability was essential to reduce friction and improve adoption.",
    results:
      "The final platform delivered a streamlined and efficient cloud management experience. Improved navigation and clearer system visibility helped users manage infrastructure more effectively. The refined design strengthened brand credibility, increased user confidence, and provided a scalable foundation ready for future expansion.",
    conclusion:
      "Cloudvara demonstrates how thoughtful design and strong technical structure can elevate complex digital platforms. By aligning usability, security, and performance, the project delivered a reliable and future-ready cloud solution that supports business growth and innovation. Cloudvara is positioned to scale alongside evolving technology demands.",
  },
  {
    slug: "lumixpay",
    name: "Lumixpay",
    service: "Fintech  Saas Dashboard",
    category: "UIUX Design",
    year: "2026",
    thumbnail: "/images/eciy38Xr2hliiCmLvWE4wLb5eHA.png",
    hero: "/images/eciy38Xr2hliiCmLvWE4wLb5eHA.png",
    gallery: [
      "/images/TkwjXnShtHQyU61DEoKRaEOedw.png",
      "/images/lvLCrUN351Wuv8frp3Qq7Fkz77M.png",
    ],
    fullWidth: "/images/TUor3z1b83AHNAZmW5VRBMEddQ.jpg",
    overview:
      "Lumixpay is a modern digital payment platform designed to enable fast, secure, and seamless online transactions for businesses and consumers. The project focused on building a clean, trustworthy, and intuitive user experience that simplifies payments while supporting scalability and performance. The visual direction reflects reliability, innovation, and clarity to strengthen user confidence and brand credibility.",
    challenge:
      "The main challenge was creating a payment experience that feels both powerful and effortless. The platform needed to communicate trust instantly while handling complex financial workflows in the background. Ensuring strong security perception, minimizing friction during transactions, optimizing performance, and maintaining a consistent visual identity across the platform were critical aspects of the project.",
    results:
      "The final product delivered a streamlined and highly usable payment experience. Users can complete transactions faster with improved clarity and reduced friction. The refined interface strengthened brand trust, improved engagement, and created a scalable foundation capable of supporting future growth and feature expansion.",
    conclusion:
      "Lumixpay demonstrates how strategic design and user-centered thinking can elevate fintech experiences. By balancing simplicity, security, and performance, the project delivered a reliable digital payment platform that supports modern business needs and long-term scalability. Lumixpay is well-positioned to continue evolving in a competitive digital payments landscape.",
  },
  {
    slug: "shoplume",
    name: "Shoplume",
    service: "E-commerce",
    category: "Digital Marketing",
    year: "2025",
    thumbnail: "/images/vPHmrAel3q5GtKmpPuZSN68TZU.png",
    hero: "/images/vPHmrAel3q5GtKmpPuZSN68TZU.png",
    gallery: [
      "/images/kZzg2vOCOqk9JashLQ1mh9cdGpw.jpeg",
      "/images/a795qi2LAKXCEnwrwK9N6Sk5Q.jpg",
    ],
    fullWidth: "/images/9hrovGCF8uFCnQ65NK36m60BOH4.jpeg",
    overview:
      "Shoplume is a modern e-commerce platform designed to deliver a smooth, visually engaging, and conversion-focused shopping experience. The project aimed to create a storefront that balances strong brand identity with intuitive navigation, helping customers discover products effortlessly and complete purchases with confidence. Every element was crafted to support usability, performance, and scalability.",
    challenge:
      "The main challenge was building an e-commerce experience that feels premium while remaining simple, fast, and easy to use. The platform needed clear product discovery, a frictionless checkout flow, fast load times across all devices, and a consistent visual language that builds trust. At the same time, the structure had to support future product growth without sacrificing performance or clarity.",
    results:
      "Shoplume demonstrates how thoughtful e-commerce design can elevate both user experience and business results. The project successfully delivered a clean, modern, and conversion-driven online store that supports scalability and long-term success. With a strong visual identity and user-focused approach, Shoplume is well-positioned to grow and adapt in an evolving digital marketplace.",
    conclusion:
      "Shoplume highlights the impact of thoughtful e-commerce design combined with user-focused strategy. The project successfully delivered a clean, modern, and conversion-driven online store that enhances both customer experience and business performance. With its flexible and scalable structure, Shoplume is well-positioned for long-term success.",
  },
  {
    slug: "healthora",
    name: "Healthora",
    service: "Healthora",
    category: "UIUX Design",
    year: "2025",
    thumbnail: "/images/jk3hPFiO0bzA1QpGKKrBKad6UOw.png",
    hero: "/images/jk3hPFiO0bzA1QpGKKrBKad6UOw.png",
    gallery: [
      "/images/4sYBP4plE9vUu7MXZVivIMSEA.jpeg",
      "/images/HA48877c2BECumdT8IHwaKac.jpeg",
    ],
    fullWidth: "/images/UUOo3z78MzMZSwQeFFVil46y57M.png",
    overview:
      "Healthora is a modern digital healthcare platform designed to improve access to health services and deliver a seamless patient experience. The project focused on creating a calm, trustworthy, and user-friendly interface that supports appointment booking, health information access, and ongoing patient engagement. The design emphasizes clarity, accessibility, and reliability to meet the needs of both patients and healthcare providers.",
    challenge:
      "The primary challenge was designing a healthcare platform that balances simplicity with the complexity of medical information. The experience needed to feel reassuring and easy to use while supporting critical workflows and sensitive data. Building trust through visual design, ensuring accessibility for a wide range of users, and maintaining compliance-ready structure were key challenges throughout the project.",
    results:
      "The final platform delivered a clear and approachable healthcare experience. Improved navigation and content structure helped users find information faster and manage appointments with ease. The refined visual identity increased user confidence, strengthened credibility, and supported higher engagement across the platform.",
    conclusion:
      "Healthora demonstrates how thoughtful digital design can enhance healthcare experiences. By focusing on usability, accessibility, and trust, the project delivered a scalable and user-centered solution that supports better patient interaction and long-term platform growth. Healthora is well-positioned to evolve alongside the needs of modern healthcare services.",
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string) {
  const index = projects.findIndex((p) => p.slug === slug);
  return {
    previous: index > 0 ? projects[index - 1] : null,
    next: index < projects.length - 1 ? projects[index + 1] : null,
  };
}

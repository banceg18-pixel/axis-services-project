import type { SVGProps } from "react";

const S = (props: SVGProps<SVGSVGElement>) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...props,
});

export function ArrowRight(props: SVGProps<SVGSVGElement>) {
  return (<svg {...S(props)}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
}
export function ArrowUpRight(props: SVGProps<SVGSVGElement>) {
  return (<svg {...S(props)}><path d="M7 17 17 7" /><path d="M8 7h9v9" /></svg>);
}
export function MenuIcon(props: SVGProps<SVGSVGElement>) {
  return (<svg {...S(props)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
}
export function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (<svg {...S(props)}><path d="M6 6 18 18M18 6 6 18" /></svg>);
}
export function ChevronDown(props: SVGProps<SVGSVGElement>) {
  return (<svg {...S(props)}><path d="m6 9 6 6 6-6" /></svg>);
}
export function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (<svg {...S(props)}><path d="m5 12 5 5L20 6" /></svg>);
}
export function StarIcon(props: SVGProps<SVGSVGElement>) {
  return (<svg viewBox="0 0 24 24" fill="currentColor" {...props}><path d="m12 2 2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77 5.82 21l1.18-6.88-5-4.87 7.1-1.01L12 2Z" /></svg>);
}
export function PhoneIcon(props: SVGProps<SVGSVGElement>) {
  return (<svg {...S({ strokeWidth: 1.6, ...props })}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" /></svg>);
}
export function MailIcon(props: SVGProps<SVGSVGElement>) {
  return (<svg {...S({ strokeWidth: 1.6, ...props })}><rect x="2" y="4" width="20" height="16" rx="3" /><path d="m2 7 10 6 10-6" /></svg>);
}
export function PinIcon(props: SVGProps<SVGSVGElement>) {
  return (<svg {...S({ strokeWidth: 1.6, ...props })}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>);
}

const productPaths: Record<string, React.ReactNode> = {
  bolt: <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />,
  car: (<><path d="M5 17H3v-5l2-5h14l2 5v5h-2" /><path d="M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0" /><path d="M5 12h14" /></>),
  tools: (<><path d="M14.5 5.5a3.5 3.5 0 0 0-4.9 4.3L4 15.4V20h4.6l5.6-5.6a3.5 3.5 0 0 0 4.3-4.9l-2.5 2.5-2-2 2.5-2.5Z" /></>),
  spark: (<><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><path d="m6.5 6.5 2 2M15.5 15.5l2 2M17.5 6.5l-2 2M8.5 15.5l-2 2" /></>),
  refresh: (<><path d="M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5M3 21v-5h5" /></>),
  wallet: (<><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M16 12h2" /><path d="M3 9h13a2 2 0 0 1 2 2" /></>),
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  shield: (<><path d="M12 3 5 6v5c0 4.5 3 8 7 9 4-1 7-4.5 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>),
  sliders: (<><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4" /><circle cx="16" cy="6" r="2" /><circle cx="8" cy="12" r="2" /><circle cx="14" cy="18" r="2" /></>),
};

export function ProductIcon({ name, ...props }: { name: string } & SVGProps<SVGSVGElement>) {
  return <svg {...S(props)}>{productPaths[name] ?? productPaths.bolt}</svg>;
}

const socialPaths: Record<string, string> = {
  instagram: "M16.5 3h-9A4.5 4.5 0 0 0 3 7.5v9A4.5 4.5 0 0 0 7.5 21h9a4.5 4.5 0 0 0 4.5-4.5v-9A4.5 4.5 0 0 0 16.5 3Zm-4.5 13a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm5-9.25a1 1 0 1 1 0-2 1 1 0 0 1 0 2ZM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z",
  linkedin: "M6.94 7.5a1.56 1.56 0 1 1 0-3.12 1.56 1.56 0 0 1 0 3.12ZM5.5 9h2.88v9.5H5.5V9Zm5 0h2.76v1.3h.04c.38-.72 1.32-1.48 2.72-1.48 2.9 0 3.48 1.9 3.48 4.38v5.3h-2.88v-4.7c0-1.12-.02-2.56-1.56-2.56-1.56 0-1.8 1.22-1.8 2.48v4.78H10.5V9Z",
  x: "M17.53 3H20l-5.46 6.24L21 21h-5.06l-3.96-5.18L7.4 21H4.92l5.84-6.68L3.5 3h5.18l3.58 4.74L17.53 3Zm-.89 16.2h1.37L7.43 4.72H5.96L16.64 19.2Z",
  tiktok: "M16.5 3c.3 2.1 1.5 3.6 3.5 3.9v2.7c-1.3.1-2.5-.2-3.6-.8v5.8a5.6 5.6 0 1 1-5.6-5.6c.3 0 .6 0 .9.1v2.8a2.8 2.8 0 1 0 2 2.7V3h2.8Z",
};

export function SocialIcon({ name, ...props }: { name: string } & SVGProps<SVGSVGElement>) {
  return (<svg viewBox="0 0 24 24" fill="currentColor" {...props}><path d={socialPaths[name] ?? ""} /></svg>);
}

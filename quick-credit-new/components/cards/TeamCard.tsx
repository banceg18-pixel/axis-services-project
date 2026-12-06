import Link from "next/link";
import Image from "next/image";
import type { TeamMember } from "@/lib/types";
import { ArrowUpRight } from "@/components/ui/icons";

export function TeamCard({ member }: { member: TeamMember }) {
  const href = `/conseillers/${member.slug}`;
  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-ice-2">
        <Image
          src={member.portrait}
          alt={member.name}
          fill
          sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
        <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center bg-white/90 text-navy opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-5">
        <h3 className="text-[20px] font-medium text-navy">{member.name}</h3>
        <p className="mt-1 text-[15px] text-navy/60">{member.role}</p>
      </div>
    </Link>
  );
}

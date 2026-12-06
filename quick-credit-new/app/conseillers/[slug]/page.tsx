import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TEAM, getTeamMember, otherMembers } from "@/data/team";
import { SOCIALS } from "@/data/site";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { TeamCard } from "@/components/cards/TeamCard";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { ArrowRight, SocialIcon } from "@/components/ui/icons";

export function generateStaticParams() {
  return TEAM.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const m = getTeamMember(slug);
  if (!m) return {};
  return { title: `${m.name} — ${m.role}`, description: m.bio[0] };
}

export default async function TeamDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = getTeamMember(slug);
  if (!member) notFound();
  const others = otherMembers(slug, 3);

  return (
    <>
      <section className="bg-white">
        <div className="container-x pt-10 md:pt-14">
          <Link
            href="/conseillers"
            className="inline-flex items-center gap-2 text-sm font-medium text-navy/60 transition-colors hover:text-navy"
          >
            <ArrowRight className="h-4 w-4 rotate-180" />
            Tous les conseillers
          </Link>

          <div className="mt-8 grid gap-10 pb-20 lg:grid-cols-12 lg:gap-x-14 md:pb-28">
            <Reveal className="lg:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden bg-ice-2">
                <Image
                  src={member.portrait}
                  alt={member.name}
                  fill
                  sizes="(max-width:1024px) 100vw, 40vw"
                  className="object-cover"
                  priority
                />
              </div>
              <div className="mt-6">
                <p className="text-sm font-medium uppercase tracking-wide text-navy/50">
                  Réseaux
                </p>
                <div className="mt-3 flex gap-3">
                  {SOCIALS.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} sur ${s.label}`}
                      className="flex h-9 w-9 items-center justify-center border border-ice-2 text-navy/70 transition-colors hover:bg-navy hover:text-white"
                    >
                      <SocialIcon name={s.icon} className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-7" delay={0.1}>
              <h1 className="h-display text-[34px] md:text-[44px]">{member.name}</h1>
              <p className="mt-2 text-[17px] text-blue-brand">{member.role}</p>
              <div className="mt-8 space-y-5 text-[16px] leading-relaxed text-navy/70">
                {member.bio.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Autres conseillers */}
      <section className="bg-ice">
        <div className="container-x py-20 md:py-28">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel>Nos conseillers</SectionLabel>
              <h2 className="h-display mt-5 text-[28px] md:text-[38px]">
                Les autres membres de l'équipe
              </h2>
              <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-navy/70">
                Découvrez les conseillers qui vous accompagnent sur l'ensemble de nos
                solutions de financement.
              </p>
            </div>
            <Button href="/conseillers" variant="primary" arrow className="shrink-0">
              Voir tous les conseillers
            </Button>
          </div>

          <Stagger className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((m) => (
              <StaggerItem key={m.slug}>
                <TeamCard member={m} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}

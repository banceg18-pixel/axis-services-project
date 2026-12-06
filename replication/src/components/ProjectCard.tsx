import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/data/projects";
import Reveal from "./Reveal";

export default function ProjectCard({
  project,
  delay = 0,
}: {
  project: Project;
  delay?: number;
}) {
  return (
    <Reveal delay={delay}>
      <Link href={`/works/${project.slug}`} className="group block">
        <div className="relative aspect-[4/3] overflow-hidden bg-mist rounded-[6px]">
          <Image
            src={project.thumbnail}
            alt={project.name}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>
        <div className="flex items-center justify-between mt-4 text-muted text-[15px]">
          <span>{project.service}</span>
          <span>{project.year}</span>
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="font-bold text-xl">{project.name}</span>
          <span className="text-muted text-[15px]">{project.category}</span>
        </div>
      </Link>
    </Reveal>
  );
}

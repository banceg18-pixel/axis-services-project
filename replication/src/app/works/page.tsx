import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import ProjectCard from "@/components/ProjectCard";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Works – Halo Studio",
  description:
    "A curated collection of projects crafted with strategy, clarity, and purpose.",
};

export default function WorksPage() {
  return (
    <section className="pt-10 md:pt-16 pb-20 md:pb-28">
      <div className="mx-auto max-w-[1320px] px-5 md:px-8">
        <SectionHeading
          title={["Our", "works"]}
          description="A curated collection of projects crafted with strategy, clarity, and purpose."
        />
        <div className="grid md:grid-cols-2 gap-x-6 gap-y-12 mt-14">
          {projects.map((project, i) => (
            <ProjectCard key={project.slug} project={project} delay={(i % 4) * 0.06} />
          ))}
        </div>
        <div className="flex justify-center mt-16">
          <button className="rounded-[10px] bg-black text-white px-10 py-4 font-semibold hover:bg-accent transition-colors">
            Load More
          </button>
        </div>
      </div>
    </section>
  );
}

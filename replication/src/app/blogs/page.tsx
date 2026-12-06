import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import BlogCard from "@/components/BlogCard";
import { blogPosts } from "@/data/blogs";

export const metadata: Metadata = {
  title: "Blogs & Articles – Halo Studio",
  description:
    "Strategic design services crafted to create clarity, consistency, and growth.",
};

export default function BlogsPage() {
  return (
    <section className="pt-10 md:pt-16 pb-20 md:pb-28">
      <div className="mx-auto max-w-[1320px] px-5 md:px-8">
        <SectionHeading
          title={["Blogs &", "articles"]}
          description="A curated collection of projects crafted with strategy, clarity, and purpose."
        />
        <div className="grid md:grid-cols-2 gap-x-6 gap-y-12 mt-14">
          {blogPosts.map((post, i) => (
            <BlogCard key={post.slug} post={post} delay={(i % 4) * 0.06} />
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

import Link from "next/link";
import Image from "next/image";
import type { BlogPost } from "@/lib/types";
import { ArrowUpRight } from "@/components/ui/icons";

export function BlogCard({ post, featured = false }: { post: BlogPost; featured?: boolean }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group flex flex-col overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-soft ${
        featured ? "md:flex-row" : ""
      }`}
    >
      <div className={`relative overflow-hidden ${featured ? "aspect-[16/10] md:aspect-auto md:w-1/2" : "aspect-[16/10]"}`}>
        <Image src={post.image} alt={post.title} fill
          sizes={featured ? "(max-width:768px) 100vw, 50vw" : "(max-width:768px) 100vw, 33vw"}
          className="object-cover transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold text-brand-700">{post.category}</span>
      </div>
      <div className={`flex flex-1 flex-col p-6 ${featured ? "md:justify-center md:p-10" : ""}`}>
        <span className="text-xs text-ink/45">{post.date}</span>
        <h3 className={`mt-2 font-display font-semibold leading-snug text-ink ${featured ? "text-[24px] md:text-[28px]" : "text-[19px]"}`}>
          {post.title}
        </h3>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/65">{post.excerpt}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand-700">
          Lire l'article <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}

import Link from "next/link";
import Image from "next/image";
import type { NewsPost } from "@/lib/types";
import { ArrowUpRight } from "@/components/ui/icons";

export function NewsCard({
  post,
  featured = false,
}: {
  post: NewsPost;
  featured?: boolean;
}) {
  const href = `/actualites/${post.slug}`;
  return (
    <Link
      href={href}
      className={`group flex flex-col overflow-hidden border border-ice-2 bg-white transition-colors hover:border-navy/20 ${
        featured ? "md:flex-row" : ""
      }`}
    >
      <div
        className={`relative overflow-hidden ${
          featured ? "aspect-[16/10] md:aspect-auto md:w-1/2" : "aspect-[16/10]"
        }`}
      >
        <Image
          src={post.image}
          alt={post.title}
          fill
          sizes={featured ? "(max-width:768px) 100vw, 50vw" : "(max-width:768px) 100vw, 33vw"}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
      </div>
      <div className={`flex flex-1 flex-col p-7 ${featured ? "md:justify-center md:p-10" : ""}`}>
        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="bg-ice-2 px-2.5 py-1 text-navy">{post.category}</span>
          <span className="text-navy/50">{post.date}</span>
        </div>
        <h3
          className={`mt-4 font-medium leading-snug text-navy ${
            featured ? "text-[24px] md:text-[28px]" : "text-[19px]"
          }`}
        >
          {post.title}
        </h3>
        {featured && (
          <p className="mt-3 text-[15px] leading-relaxed text-navy/70">{post.excerpt}</p>
        )}
        <span className="mt-6 inline-flex items-center gap-2 text-[15px] font-medium text-blue-brand">
          Lire l'article
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}

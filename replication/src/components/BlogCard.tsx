import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/data/blogs";
import Reveal from "./Reveal";

export default function BlogCard({
  post,
  delay = 0,
}: {
  post: BlogPost;
  delay?: number;
}) {
  return (
    <Reveal delay={delay}>
      <Link href={`/blogs/${post.slug}`} className="group block">
        <div className="relative aspect-[4/3] overflow-hidden bg-mist rounded-[6px]">
          <Image
            src={post.cardImage}
            alt={post.cardTitle}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>
        <div className="flex items-center gap-2 mt-4 text-muted text-[15px]">
          <span>{post.date}</span>
          <span>•</span>
          <span>{post.category}</span>
        </div>
        <p className="font-bold text-xl mt-1 group-hover:text-accent transition-colors">
          {post.cardTitle}
        </p>
      </Link>
    </Reveal>
  );
}

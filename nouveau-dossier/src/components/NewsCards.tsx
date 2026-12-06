import Link from "next/link";
import ServiceIcon from "./service/ServiceIcon";
import { frenchSpacing } from "@/lib/typography";
import type { NewsPost } from "@/server/types";

/** AAAA-MM-JJ → "27 septembre 2026". */
export function formatPostDate(date: string): string {
  const parsed = new Date(`${date}T12:00:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

/** News cards: photo, date, title, excerpt; three to a row on desktop. */
export default function NewsCards({ posts }: { posts: NewsPost[] }) {
  return (
    <ul className="svc-grid svc-grid--3 svc-news">
      {posts.map((post) => (
        <li key={post.id} className="svc-card svc-news__card">
          <Link className="svc-news__link" href={`/actualites/${post.slug}/`}>
            <span className="svc-news__media">
              {post.image ? <img src={post.image} alt="" loading="lazy" /> : <ServiceIcon name="news" size={36} />}
            </span>
            <span className="svc-news__body">
              <time className="svc-news__date" dateTime={post.date}>
                {formatPostDate(post.date)}
              </time>
              <span className="svc-news__title">{frenchSpacing(post.title)}</span>
              {post.excerpt ? <span className="svc-news__excerpt">{frenchSpacing(post.excerpt)}</span> : null}
              <span className="svc-news__more">
                Lire l&rsquo;article <ServiceIcon name="arrow" size={16} />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

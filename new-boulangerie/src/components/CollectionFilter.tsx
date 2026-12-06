import Link from "next/link";
import { filters } from "@/data/categories";
import { Icon } from "./icons";
import s from "./CollectionFilter.module.css";

/** Framer "Collection Button" bar. Each entry is a link to its own page; `active` = current page's key. */
export default function CollectionFilter({ active }: { active: string }) {
  return (
    <div className={s.scroll}>
      <nav className={s.pill} aria-label="Catégories">
        {filters.map((f) => {
          const on = f.key === active;
          return (
            <Link
              key={f.key}
              href={f.href}
              className={`${s.link} ${on ? s.on : ""}`}
              style={{ "--fc": f.color } as React.CSSProperties}
              aria-current={on ? "page" : undefined}
            >
              <span className={s.icon}>
                <Icon name={f.key} className={s.iconDefault} />
                <Icon name={f.key} className={s.iconHover} />
              </span>
              <p className={`t-label ${s.title}`}>{f.label}</p>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

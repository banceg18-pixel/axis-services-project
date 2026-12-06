/** Line icons of the service and about pages (24 px grid, stroke = currentColor). */
const PATHS = {
  phone:
    "M5 4h3.2l1.6 4-2 1.3a11 11 0 0 0 5 5l1.3-2 4 1.6V17a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  calendar: "M5 6h14v13H5zM5 10h14M9 4v4M15 4v4M9 14h2M13 14h2M9 17h2",
  pin: "M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11zM12 12.2a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  check: "M5 12.5l4.2 4.2L19 7",
  shield: "M12 3l7 3v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6zM8.8 12l2.2 2.2 4.3-4.4",
  scale: "M12 4v16M7 20h10M5 8h14M5 8l-2.5 5.5a3 3 0 0 0 5 0zM19 8l-2.5 5.5a3 3 0 0 0 5 0zM12 4l-1.5 2h3z",
  id: "M3.5 6h17v12h-17zM7 14.5c.6-1.4 1.6-2 3-2s2.4.6 3 2M10 11a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4zM15 9.5h3M15 12.5h3",
  gem: "M7 4h10l4 5-9 11L3 9zM3 9h18M9.5 4 8 9l4 11 4-11-1.5-5",
  chat: "M4 5h16v11H9l-5 4zM8 9.5h8M8 12.5h5",
  arrow: "M5 12h14M13 6l6 6-6 6",
  briefcase: "M4 8h16v11H4zM9 8V5.5h6V8M4 13h16",
  news: "M5 5h11v14H5zM16 9h3v8.5a1.5 1.5 0 0 1-3 0M8 9h5M8 12h5M8 15h3",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c.7-3.3 3-5 6-5s5.3 1.7 6 5M16 11a3 3 0 1 0 0-6M17.5 15c2 .5 3.2 2.2 3.5 5",
  walk: "M13 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM10 21l2-6-2.5-2.5L11 8l3 3h3M9.5 12.5 7 21M11 8 7.5 10v3",
} as const;

export type IconName = keyof typeof PATHS;

export default function ServiceIcon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="svc-icon"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

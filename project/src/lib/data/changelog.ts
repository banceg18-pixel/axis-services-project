export type ChangeType = "New feature" | "Improvement" | "Bug Fix";

export type ChangelogEntry = {
  type: ChangeType;
  title: string;
  version: string;
  date: string;
  body: string;
};

export const changelog: ChangelogEntry[] = [
  {
    type: "New feature",
    title: "Advanced budget alerts",
    version: "v2.5.0",
    date: "June 12, 2026",
    body: "Create flexible budget thresholds for every team, department, and project with real-time monitoring. Receive instant alerts as spending approaches predefined limits, helping your finance team prevent budget overruns before they happen.",
  },
  {
    type: "Improvement",
    title: "Faster receipt processing",
    version: "v2.4.1",
    date: "May 28, 2026",
    body: "Receipt scanning is now up to 40% faster with improved OCR accuracy, delivering more reliable data extraction from multi-page receipts, international formats, and complex layouts while reducing manual corrections.",
  },
  {
    type: "Bug Fix",
    title: "Approval workflow fixes",
    version: "v2.4.1",
    date: "May 28, 2026",
    body: "Resolved an issue where approval requests above certain thresholds could be routed to the wrong approver, and fixed a rare case where notifications were delayed for multi-step approval chains.",
  },
  {
    type: "New feature",
    title: "Multi-entity consolidated reporting",
    version: "v2.4.0",
    date: "May 2, 2026",
    body: "Roll up spend across every entity into a single consolidated view, or drill into any company instantly. Multi-currency support and automated FX conversion are included out of the box.",
  },
  {
    type: "Improvement",
    title: "Redesigned transactions table",
    version: "v2.3.2",
    date: "April 15, 2026",
    body: "The transactions table is now faster, supports saved views, and lets you group by team, project, vendor, or category with a single click.",
  },
  {
    type: "Bug Fix",
    title: "Card issuance edge cases",
    version: "v2.3.1",
    date: "April 3, 2026",
    body: "Fixed an issue where virtual cards occasionally failed to activate immediately after issuance, and improved error messaging during card provisioning.",
  },
];

export const changelogTypes: ("All" | ChangeType)[] = ["All", "New feature", "Improvement", "Bug Fix"];

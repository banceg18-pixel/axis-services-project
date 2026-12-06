export type Story = {
  slug: string;
  company: string;
  headline: string; // short result headline used on cards
  title: string; // full story title
  quote: string;
  author: { name: string; role: string };
  industry: string;
  segment: "Enterprise" | "Growth" | "Mid-market";
  industryTag: string; // uppercase display tag
  stats: { value: string; label: string }[];
  companySize: string;
  plan: string;
  about: string;
  challenge: string;
  solution: string;
  results: string[];
  impact: string;
  lookingAhead: string;
};

export const stories: Story[] = [
  {
    slug: "how-fuse-helped-skyline-labs-close-in-11-hrs",
    company: "Skyline Labs",
    headline: "78% faster month-end close",
    title: "How Fuse helped Skyline Labs close in 11 hrs",
    quote:
      "We cut our month-end close from 5 days to 11 hours. The accounting sync alone justified the switch. Everything else was a bonus.",
    author: { name: "Rachel Owens", role: "Head of Finance, Skyline Labs" },
    industry: "B2B SaaS",
    segment: "Enterprise",
    industryTag: "B2B SaaS",
    stats: [
      { value: "78% Faster", label: "Month end close" },
      { value: "$50K+", label: "Annual time savings" },
      { value: "90 Days", label: "Without policy violations" },
      { value: "Auto Sync", label: "Supported on one system" },
    ],
    companySize: "1000+ employees",
    plan: "Enterprise",
    about:
      "Skyline Labs is a growing B2B software company helping businesses streamline operations through cloud-based technology solutions. With 85 employees and a rapidly expanding customer base, the company needed a more efficient way to manage financial operations, maintain spending visibility, and support continued growth without increasing administrative overhead.",
    challenge:
      "Skyline Labs was closing the books manually every month — spending nearly five days reconciling spreadsheets, chasing receipts, and coding transactions by hand. With a lean finance team of just two people, valuable time was being spent on administrative work instead of forecasting, budgeting, and strategic planning. As the company grew, the process became increasingly difficult to scale.",
    solution:
      "Fuse replaced Skyline Labs' manual workflow with automated receipt capture, AI-powered GL coding, and real-time QuickBooks synchronization. Every transaction was categorized automatically, approvals were routed through predefined workflows, and finance gained a single source of truth for company spend. Purchases above $500 were automatically flagged for review, eliminating inconsistent approval processes.",
    results: [
      "Per-card spend limits by amount, category, or merchant",
      "Saved 3 hours per employee per month on expense reporting",
      "Achieved zero out of policy transactions within the first 90 days",
      "Improved visibility into company wide spending in real time",
      "Finance shifted focus from manual reconciliation to strategic decision making",
    ],
    impact:
      "Before Fuse, the finance team spent most of their time reconciling transactions, tracking receipts, and manually updating accounting records. With automation handling routine tasks, the team can now focus on budgeting, forecasting, and strategic financial planning.",
    lookingAhead:
      "Following the success of their initial rollout, Skyline Labs expanded Fuse across every department. Today, finance leaders have real-time visibility into spending, stronger policy compliance, and a foundation that can scale alongside the company's growth.",
  },
  {
    slug: "how-meridian-health-eliminated-policy-violations",
    company: "Meridian Health",
    headline: "Zero policy violations in 8 months",
    title: "How Meridian Health eliminated policy violations",
    quote:
      "Healthcare compliance doesn't leave room for expense policy gaps. Fuse enforces our policies automatically, and we haven't had a policy violation in 8 months.",
    author: { name: "Daniel Price", role: "VP Finance, Meridian Health" },
    industry: "Healthcare",
    segment: "Growth",
    industryTag: "Healthcare",
    stats: [
      { value: "0", label: "Policy violations in 8 months" },
      { value: "100%", label: "Receipt compliance" },
      { value: "5x", label: "Faster approvals" },
      { value: "Real-time", label: "Spend visibility" },
    ],
    companySize: "500-1000 employees",
    plan: "Growth",
    about:
      "Meridian Health operates a network of outpatient clinics where every dollar of spend must meet strict compliance requirements. The finance team needed controls that enforce policy automatically without slowing down clinicians and operations staff.",
    challenge:
      "Manual expense policies were impossible to enforce consistently across dozens of locations. Out-of-policy spend was only caught after the fact during month-end review, creating compliance risk and hours of rework for a small finance team.",
    solution:
      "Fuse applied per-team spend limits, merchant category restrictions, and automatic receipt requirements at the point of transaction. Non-compliant purchases are blocked or routed for approval before money leaves the business, giving finance confidence that every expense meets policy.",
    results: [
      "Zero out-of-policy transactions across all locations",
      "100% receipt capture through email and mobile",
      "Approval turnaround reduced from days to hours",
      "Complete, audit-ready logs for every transaction",
      "Finance freed from manual compliance checks",
    ],
    impact:
      "Policy enforcement moved from a monthly cleanup exercise to a built-in control. The finance team spends its time on analysis and planning rather than chasing receipts and documenting exceptions.",
    lookingAhead:
      "Meridian Health is extending Fuse controls to new clinics as the network grows, confident that compliance will scale automatically with every new location.",
  },
  {
    slug: "how-orion-ventures-unified-14-portfolio-companies",
    company: "Orion Ventures",
    headline: "14 entities managed in one dashboard",
    title: "How Orion Ventures unified 14 portfolio companies",
    quote:
      "Managing expenses across 14 portfolio companies was a constant challenge. Fuse gave us complete visibility and our LPs noticed.",
    author: { name: "Sofia Marin", role: "CFO, Orion Ventures" },
    industry: "Venture Capital",
    segment: "Enterprise",
    industryTag: "Venture Capital",
    stats: [
      { value: "14", label: "Entities in one dashboard" },
      { value: "1 Day", label: "Multi-entity close" },
      { value: "100%", label: "Spend visibility" },
      { value: "Multi-currency", label: "Supported out of the box" },
    ],
    companySize: "100-500 employees",
    plan: "Enterprise",
    about:
      "Orion Ventures is an early-stage investment firm managing finance operations across 14 portfolio companies, each with its own accounts, currencies, and reporting needs.",
    challenge:
      "Consolidating spend across every portfolio company meant exporting spreadsheets from multiple systems and manually stitching them together — a slow, error-prone process that made real-time oversight impossible.",
    solution:
      "Fuse brought every entity into a single multi-entity dashboard with consolidated reporting, multi-currency support, and automated GL sync. Finance can drill into any company or roll everything up into one view instantly.",
    results: [
      "All 14 entities managed from one dashboard",
      "Multi-entity close completed in a single day",
      "Real-time, consolidated spend visibility for LPs",
      "Automated multi-currency reconciliation",
      "Standardized controls across every portfolio company",
    ],
    impact:
      "The finance team replaced days of manual consolidation with instant, always-current reporting — improving oversight and strengthening confidence with limited partners.",
    lookingAhead:
      "As new companies join the portfolio, Orion onboards them onto Fuse in minutes, keeping governance consistent as the fund scales.",
  },
  {
    slug: "how-apex-digital-gained-control-of-project-spend",
    company: "Apex Digital",
    headline: "Full visibility into project spend",
    title: "How Apex Digital gained control of project spend",
    quote:
      "Every expense now maps to a client and a project automatically. We finally know our true project margins in real time.",
    author: { name: "Marcus Webb", role: "Operations Director, Apex Digital" },
    industry: "Digital Agency",
    segment: "Mid-market",
    industryTag: "Digital Agency",
    stats: [
      { value: "100%", label: "Expenses mapped to projects" },
      { value: "18%", label: "Margin improvement" },
      { value: "3 hrs", label: "Saved per employee monthly" },
      { value: "Real-time", label: "Project reporting" },
    ],
    companySize: "100-500 employees",
    plan: "Growth",
    about:
      "Apex Digital is a full-service marketing agency running dozens of concurrent client projects, each with its own budget and billable spend.",
    challenge:
      "Project costs were tracked in spreadsheets after the fact, making it hard to know real-time margins or flag overspend before a project went over budget.",
    solution:
      "With Fuse, every card transaction and invoice is tagged to a client and project at the point of spend. Budgets are tracked live, and managers get alerts as projects approach their limits.",
    results: [
      "Every expense automatically mapped to a client and project",
      "Live budget tracking across all active projects",
      "Early alerts before projects exceed budget",
      "Accurate, real-time project margins",
      "Faster, cleaner client billing",
    ],
    impact:
      "Project managers can course-correct mid-engagement instead of discovering overspend at close, protecting margins across the agency's book of business.",
    lookingAhead:
      "Apex Digital now uses Fuse project data to price new engagements more accurately and plan capacity with confidence.",
  },
  {
    slug: "how-brightpath-streamlined-approvals-compliance",
    company: "BrightPath",
    headline: "Streamlined approvals & compliance",
    title: "How BrightPath streamlined approvals & compliance",
    quote:
      "Approvals used to live in email threads. Now every request is routed, documented, and compliant by default.",
    author: { name: "Elena Fischer", role: "Finance Lead, BrightPath" },
    industry: "Business Consulting",
    segment: "Mid-market",
    industryTag: "Business Consulting",
    stats: [
      { value: "4x", label: "Faster approvals" },
      { value: "100%", label: "Documented spend" },
      { value: "60%", label: "Less manual work" },
      { value: "Audit-ready", label: "Logs by default" },
    ],
    companySize: "100-500 employees",
    plan: "Growth",
    about:
      "BrightPath is a management consultancy where consultants incur travel and client spend across many engagements, all requiring documented approvals.",
    challenge:
      "Approvals were handled over email and chat, leaving no consistent audit trail and creating delays whenever an approver was travelling.",
    solution:
      "Fuse introduced structured approval workflows with thresholds by role and department. Every request is routed automatically, approved in a tap, and recorded in a tamper-resistant log.",
    results: [
      "Approval workflows routed by role and threshold",
      "Every decision captured in an audit-ready log",
      "Approval times cut by 4x",
      "Manual follow-up reduced by 60%",
      "Consistent compliance across every engagement",
    ],
    impact:
      "Finance no longer chases approvals or reconstructs decisions at audit time — the trail is complete and always available.",
    lookingAhead:
      "BrightPath is rolling Fuse approval policies out to new practice areas as the firm expands its service lines.",
  },
];

export const featuredStorySlugs = [
  "how-meridian-health-eliminated-policy-violations",
  "how-fuse-helped-skyline-labs-close-in-11-hrs",
  "how-orion-ventures-unified-14-portfolio-companies",
];

export const storyIndustries = [
  "Healthcare",
  "Digital Agency",
  "B2B SaaS",
  "Business Consulting",
  "Venture Capital",
];

export function getStory(slug: string) {
  return stories.find((s) => s.slug === slug);
}

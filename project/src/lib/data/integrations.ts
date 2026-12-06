export type Integration = {
  name: string;
  category: string;
  description: string;
  initial: string;
  color: string;
};

export const integrations: Integration[] = [
  { name: "QuickBooks", category: "Accounting", description: "Two-way sync of transactions, GL codes, and chart of accounts", initial: "qb", color: "#2ca01c" },
  { name: "Xero", category: "Accounting", description: "Auto-push expenses and payments. Reconcile in Xero instantly.", initial: "X", color: "#13b5ea" },
  { name: "NetSuite", category: "ERP", description: "Full GL sync including multi-subsidiary and multi-currency support", initial: "N", color: "#1a5fa8" },
  { name: "Sage Intacct", category: "ERP", description: "Expense, AP, and payment sync with Sage project and entity structure", initial: "S", color: "#00a886" },
  { name: "Slack", category: "Notifications", description: "Spend alerts, approval requests, and budget notifications in Slack", initial: "#", color: "#611f69" },
  { name: "Gmail", category: "Receipt capture", description: "Forward receipts to Fuse directly from Gmail. Auto-matched to transactions.", initial: "M", color: "#ea4335" },
  { name: "Stripe", category: "Revenue sync", description: "Pull Stripe payouts and fees into Fuse for unified cash flow view", initial: "S", color: "#635bff" },
  { name: "Plaid", category: "Bank connections", description: "Securely link bank accounts for real-time balance and transaction data", initial: "P", color: "#111111" },
  { name: "Gusto", category: "Payroll", description: "Sync payroll runs to Fuse for unified people spend reporting", initial: "G", color: "#f45d48" },
  { name: "Rippling", category: "HR & payroll", description: "Employee onboarding triggers automatic Fuse card issuance", initial: "R", color: "#f2c94c" },
  { name: "Workday", category: "Enterprise HR", description: "Sync org structure, roles, and approvers from Workday to Fuse policies", initial: "W", color: "#0875c9" },
  { name: "Salesforce", category: "Accounting", description: "Link expenses to Salesforce opportunities for client project tracking", initial: "sf", color: "#00a1e0" },
];

export const integrationCategories = [
  "All",
  "Accounting",
  "ERP",
  "Notifications",
  "Receipt capture",
  "Revenue sync",
  "Bank connections",
  "Payroll",
  "HR & payroll",
  "Enterprise HR",
];

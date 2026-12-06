import { redirect } from "next/navigation";

export default function AdminPage() {
  const wpBase = (process.env.WORDPRESS_URL || "https://admin.maisonjoubert.shop").replace(/\/+$/, "");
  redirect(`${wpBase}/wp-admin/`);
}


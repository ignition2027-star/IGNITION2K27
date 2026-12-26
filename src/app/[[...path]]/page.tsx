import type { Metadata } from "next";
import catalog from "../../data/catalog.json";
import Site from "../Site";

const titles: Record<string, string> = {
  events: "Events",
  schedule: "Event schedule",
  about: "About",
  sponsors: "Sponsors and partners",
  contact: "Contact",
  register: "Register",
  checkout: "Registration",
  pass: "My pass",
  pricing: "Pricing",
  terms: "Terms and Conditions",
  privacy: "Privacy Policy",
  refunds: "Cancellation and Refund Policy",
  delivery: "Shipping and Delivery Policy",
  admin: "Admin",
  auth: "Admin login",
};

// Next.js reads this export alongside the page component.
// oxlint-disable-next-line react/only-export-components
export async function generateMetadata({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}): Promise<Metadata> {
  const [page, id] = (await params).path ?? [];
  const event = page === "events" && catalog.events.find((e) => e.id === id);
  const title = event ? event.name : titles[page];
  return {
    ...(title ? { title } : {}),
    ...(["admin", "auth", "checkout", "pass"].includes(page)
      ? { robots: { index: false } }
      : {}),
  };
}

export default function Page() {
  return <Site />;
}

import "../index.css";
import "../App.css";
import "./theme.css";
import "./polish.css";
// Next.js reads this static export alongside the root layout.
// oxlint-disable-next-line react/only-export-components
export const metadata = {
  title: { default: "IGNITION 2K27 | ANITS", template: "%s | IGNITION 2K27" },
  description:
    "IGNITION 2K27, the national tech fest of ANITS Mechanical Engineering, 7–8 January 2027. Explore events and register online.",
  icons: { icon: "/favicon.svg" },
};
// oxlint-disable-next-line react/only-export-components
export const viewport = { themeColor: "#1a0508" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

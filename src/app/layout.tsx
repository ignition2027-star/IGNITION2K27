import "../index.css";
import "../App.css";
import "./theme.css";
// Next.js reads this static export alongside the root layout.
// oxlint-disable-next-line react/only-export-components
export const metadata = {
  title: "IGNITION 2K27 | ANITS",
  description: "Mechanical Engineering · 7–8 January 2027",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

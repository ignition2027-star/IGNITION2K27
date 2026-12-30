import { BookOpen } from "lucide-react";
import type { Contest } from "../data/demo";
import { ruleBookUrl } from "./ruleBookStorage";

export function RuleBook({ event }: { event: Contest }) {
  const url = ruleBookUrl(event);
  if (!url) return null;
  return (
    <a
      className="rule-book"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${event.name} rule book (PDF, new tab)`}
    >
      <BookOpen size={17} aria-hidden="true" />
      Rule book (PDF)
    </a>
  );
}

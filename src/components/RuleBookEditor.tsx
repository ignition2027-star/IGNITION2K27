import { useState } from "react";
import type { Contest } from "../data/demo";
import { saveRuleBook, useFest } from "../stores/festival";
import { RuleBook } from "./RuleBook";
import { ruleBookStore } from "./ruleBookStorage";

export function RuleBookEditor({ event }: { event: Contest }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function publish(file: File | null) {
    if (busy || !ruleBookStore) return;
    setBusy(true);
    setNote(file ? "Uploading PDF…" : "Removing link…");
    try {
      let id = null;
      if (file) {
        if (
          file.size > 5 * 1024 * 1024 ||
          !/\.pdf$/i.test(file.name) ||
          (file.type && file.type !== "application/pdf") ||
          (await file.slice(0, 5).text()) !== "%PDF-"
        ) {
          setNote("Choose a PDF up to 5 MB.");
          return;
        }
        id = crypto.randomUUID();
        const { error } = await ruleBookStore.upload(
          `${event.id}/${id}.pdf`,
          file,
          { contentType: "application/pdf" },
        );
        if (error) throw error;
      }
      if (!(await saveRuleBook(event.id, id))) {
        setNote(useFest.getState().error || "Could not update the rule book.");
        return;
      }
      setNote(file ? "Rule book published." : "Rule book link removed.");
    } catch {
      setNote("Could not update the rule book. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="panel rule-book-editor"
      onSubmit={async (ev) => {
        ev.preventDefault();
        const form = ev.currentTarget;
        const file = new FormData(form).get("pdf");
        if (file instanceof File) {
          await publish(file);
          form.reset();
        }
      }}
    >
      <label>
        Public rule book · PDF up to 5 MB
        <input
          name="pdf"
          type="file"
          accept="application/pdf,.pdf"
          required
          disabled={busy}
          onChange={() => setNote("")}
        />
      </label>
      <div>
        <button type="submit" disabled={busy}>
          {event.ruleBook ? "Replace rule book" : "Publish rule book"}
        </button>
        <RuleBook event={event} />
        {event.ruleBook && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (
                confirm(
                  "Remove the rule book link? Anyone with the old PDF address can still open it.",
                )
              )
                void publish(null);
            }}
          >
            Remove link
          </button>
        )}
      </div>
      <small role="status">
        {note || "Publishes immediately, separately from other event edits."}
      </small>
    </form>
  );
}

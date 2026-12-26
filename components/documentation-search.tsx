"use client";

import { useEffect, useState } from "react";

/**
 * Filters the documentation sections on this page. Sections opt in with
 * data-doc-section and a data-doc-search keyword string; the section's own
 * text is searched too. Nothing is removed from the DOM, so anchor links,
 * captions and transcripts keep working when the search is cleared.
 */
export default function DocumentationSearch() {
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState<number | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-doc-section]"),
    );
    setTotal(sections.length);
    const q = query.trim().toLowerCase();
    if (!q) {
      sections.forEach((section) => {
        section.hidden = false;
      });
      setVisible(null);
      return;
    }
    const terms = q.split(/\s+/);
    let shown = 0;
    sections.forEach((section) => {
      const haystack = (
        (section.dataset.docSearch || "") +
        " " +
        (section.textContent || "")
      ).toLowerCase();
      const match = terms.every((term) => haystack.includes(term));
      section.hidden = !match;
      if (match) shown += 1;
    });
    setVisible(shown);
  }, [query]);

  return (
    <div className="min-w-0 flex-1">
      <label
        htmlFor="documentation-search"
        className="text-sm font-extrabold text-[#0d1b2e]"
      >
        Search the documentation
      </label>
      <div className="mt-1.5 flex items-center gap-2">
        <input
          id="documentation-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try “API key”, “refund”, “payout”, “tax”…"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-full border-2 border-[#bcd6ec] bg-white px-4 py-2.5 font-semibold text-[#16283c] placeholder:font-medium placeholder:text-slate-500 focus:border-[#2e7cc0] focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="shrink-0 rounded-full border-2 border-[#80b0dc] bg-white px-4 py-2.5 font-bold text-[#155282] hover:bg-[#eef6fd] focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25"
          >
            Clear
          </button>
        ) : null}
      </div>
      <p aria-live="polite" className="mt-1.5 hidden text-sm font-semibold text-slate-600 sm:block">
        {visible === null
          ? `${total} sections — start typing to filter this page.`
          : visible === 0
            ? "No sections match. Try a shorter word, or clear the search to see everything."
            : `Showing ${visible} of ${total} sections.`}
      </p>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { requestPageCounts } from "./page-count-commands";
import { usePageCountStore } from "./page-count-store";

/** "pp. 41–52", or "p. 7" for a one-page chapter. */
function pagesLabel(first: number, last: number): string {
  return first === last ? `p. ${first}` : `pp. ${first}–${last}`;
}

/**
 * Status-bar page count (DESIGN_SPEC §7.9): the book's count and the open
 * chapter's range, or a document's own count outside a book. Always an
 * estimate; the tooltip says why. A click opens Page Counts to compare formats.
 */
export function PageCountStatus() {
  const status = usePageCountStore((state) => state.status);
  const pagedPage = usePageCountStore((state) => state.pagedPage);
  if (status === null) {
    return null;
  }
  const pages = `≈ ${status.total.toLocaleString()} ${status.total === 1 ? "page" : "pages"}`;
  // In the paged view: the caret's page, numbered as in the book (DESIGN_SPEC §7.10).
  const pageLabel =
    pagedPage === null
      ? null
      : `Page ${((status.range?.first ?? 1) - 1 + pagedPage.page).toLocaleString()} of ≈ ${status.total.toLocaleString()}`;
  return (
    // A hairline keeps it apart from the word count that follows.
    <div className="border-r pr-1">
      <Button
        variant="ghost"
        size="sm"
        aria-haspopup="dialog"
        title={`Estimated for ${status.formatName}. Front matter, chapter openings, hyphenation, and a typesetter's choices all change a printed book's length. Click to compare formats.`}
        className="h-6 px-1.5 font-mono font-normal text-[12px] text-muted-foreground tabular-nums"
        onClick={requestPageCounts}
      >
        {pageLabel ??
          (status.range
            ? `${pages} · ${pagesLabel(status.range.first, status.range.last)}`
            : pages)}
      </Button>
    </div>
  );
}

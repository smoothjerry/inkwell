import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PAGED_ZOOMS, type PagedZoom } from "@/domain/paged-zoom";
import { useActiveEditorStore } from "@/features/editor";
import { useSettingsStore } from "@/stores/settings-store";
import { usePageCountStore } from "./page-count-store";

const FIT = "fit";

/** After a choice, typing goes on in the document, as after the toolbar's pickers. */
function returnToDocument(event: Event) {
  const editor = useActiveEditorStore.getState().editor;
  if (editor && !editor.isDestroyed) {
    event.preventDefault();
    editor.view.focus();
  }
}

/**
 * The paged view's zoom in the status bar (DESIGN_SPEC §7.10): the zoom in
 * effect, which a narrow window can make smaller than the one chosen, and a
 * menu of the levels. Shown only in the paged view.
 */
export function ZoomStatus() {
  const scale = usePageCountStore((state) => state.pagedScale);
  const zoom = useSettingsStore((state) => state.pagedZoom);
  const update = useSettingsStore((state) => state.update);
  if (scale === null) {
    return null;
  }
  const percent = `${Math.round(scale * 100)}%`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Zoom: ${percent}`}
          title="Zoom"
          className="h-6 px-1.5 font-mono font-normal text-[12px] text-muted-foreground tabular-nums"
        >
          {percent}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        side="top"
        className="w-32"
        onCloseAutoFocus={returnToDocument}
      >
        <DropdownMenuRadioGroup
          value={String(zoom)}
          onValueChange={(next) =>
            update({ pagedZoom: next === FIT ? FIT : (Number(next) as PagedZoom) })
          }
        >
          {PAGED_ZOOMS.map((level) => (
            <DropdownMenuRadioItem key={level} value={String(level)} className="tabular-nums">
              {level}%
            </DropdownMenuRadioItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuRadioItem value={FIT}>Fit Width</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

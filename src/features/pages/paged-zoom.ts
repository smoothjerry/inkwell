import { stepZoom } from "@/domain/paged-zoom";
import { useSettingsStore } from "@/stores/settings-store";
import { usePageCountStore } from "./page-count-store";

/** What View ▸ Zoom In, Zoom Out, Actual Size, and Fit Width do (DESIGN_SPEC §7.10). */
export type ZoomCommand = "in" | "out" | "actual" | "fit";

/**
 * Changes the paged view's zoom. Zoom In and Out step from the zoom in
 * effect, so from Fit Width, or a zoom a narrow window has scaled down, the
 * first step is the one the writer sees.
 */
export function zoomPagedView(command: ZoomCommand) {
  const settings = useSettingsStore.getState();
  if (command === "actual") {
    settings.update({ pagedZoom: 100 });
    return;
  }
  if (command === "fit") {
    settings.update({ pagedZoom: "fit" });
    return;
  }
  const chosen = settings.pagedZoom === "fit" ? 1 : settings.pagedZoom / 100;
  const scale = usePageCountStore.getState().pagedScale ?? chosen;
  settings.update({ pagedZoom: stepZoom(scale, command === "in" ? 1 : -1) });
}

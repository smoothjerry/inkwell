/** The paged view's zoom levels, in percent; 100% is 96 CSS px per inch (DESIGN_SPEC §7.10). */
export const PAGED_ZOOMS = [50, 75, 100, 125, 150, 175, 200] as const;

/** A zoom level, or "fit": as wide as the window allows. */
export type PagedZoom = (typeof PAGED_ZOOMS)[number] | "fit";

export const DEFAULT_PAGED_ZOOM: PagedZoom = 125;

/** The smallest and largest scale sheets are drawn at, whatever the window. */
export const MIN_PAGED_SCALE = 0.3;
const SMALLEST_ZOOM = 50;
const LARGEST_ZOOM = 200;
export const MAX_PAGED_SCALE = LARGEST_ZOOM / 100;

export function isPagedZoom(value: unknown): value is PagedZoom {
  return value === "fit" || PAGED_ZOOMS.includes(value as (typeof PAGED_ZOOMS)[number]);
}

/**
 * The scale sheets are drawn at. `fitScale` is the scale at which a sheet
 * fills the window's width: a sheet is never drawn wider than that, so a
 * zoom that does not fit gives way to it.
 */
export function pagedScale(zoom: PagedZoom, fitScale: number): number {
  const wanted = zoom === "fit" ? fitScale : Math.min(zoom / 100, fitScale);
  return Math.min(MAX_PAGED_SCALE, Math.max(MIN_PAGED_SCALE, wanted));
}

/**
 * The next zoom level in or out from `scale`, the scale in effect. From a
 * scale between two levels, such as Fit Width's, it goes to the nearer one
 * in that direction; past the last level it stays there.
 */
export function stepZoom(scale: number, direction: 1 | -1): PagedZoom {
  const percent = Math.round(scale * 100);
  if (direction === 1) {
    return PAGED_ZOOMS.find((level) => level > percent) ?? LARGEST_ZOOM;
  }
  return PAGED_ZOOMS.findLast((level) => level < percent) ?? SMALLEST_ZOOM;
}

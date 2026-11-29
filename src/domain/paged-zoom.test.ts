import { describe, expect, it } from "vitest";
import { DEFAULT_PAGED_ZOOM, isPagedZoom, pagedScale, stepZoom } from "./paged-zoom";

describe("isPagedZoom", () => {
  it.each([50, 100, 125, 200, "fit"])("accepts %s", (value) => {
    expect(isPagedZoom(value)).toBe(true);
  });

  it.each([0, 110, 250, "125", "Fit", null, undefined])("rejects %s", (value) => {
    expect(isPagedZoom(value)).toBe(false);
  });

  it("has a valid default", () => {
    expect(isPagedZoom(DEFAULT_PAGED_ZOOM)).toBe(true);
  });
});

describe("pagedScale", () => {
  it("uses the zoom when the sheet fits", () => {
    expect(pagedScale(125, 1.8)).toBe(1.25);
    expect(pagedScale(50, 1.8)).toBe(0.5);
  });

  it("gives way to the window when the zoom does not fit", () => {
    expect(pagedScale(150, 1.1)).toBe(1.1);
    expect(pagedScale(100, 0.85)).toBe(0.85);
  });

  it("fills the window's width for Fit Width", () => {
    expect(pagedScale("fit", 1.37)).toBe(1.37);
    expect(pagedScale("fit", 0.6)).toBe(0.6);
  });

  it("never goes past the largest level or below the smallest scale", () => {
    expect(pagedScale("fit", 3.4)).toBe(2);
    expect(pagedScale(200, 3.4)).toBe(2);
    expect(pagedScale(100, 0.1)).toBe(0.3);
  });
});

describe("stepZoom", () => {
  it("steps one level from a level", () => {
    expect(stepZoom(1.25, 1)).toBe(150);
    expect(stepZoom(1.25, -1)).toBe(100);
  });

  it("steps to the nearer level from a scale between levels", () => {
    expect(stepZoom(1.37, 1)).toBe(150);
    expect(stepZoom(1.37, -1)).toBe(125);
    expect(stepZoom(0.85, -1)).toBe(75);
  });

  it("stays at the ends", () => {
    expect(stepZoom(2, 1)).toBe(200);
    expect(stepZoom(0.5, -1)).toBe(50);
    expect(stepZoom(0.3, -1)).toBe(50);
  });

  it("ignores rounding noise in the scale", () => {
    expect(stepZoom(1.2500001, 1)).toBe(150);
    expect(stepZoom(1.2499999, -1)).toBe(100);
  });
});

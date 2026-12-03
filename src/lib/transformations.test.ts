import { describe, expect, it } from "vitest";
import { filterTransformations, publicTransformationRows, type Transformation } from "./transformations";

describe("public transformation gallery", () => {
  it("never returns hidden transformations to the public gallery", () => {
    const rows = [
      { id: "visible", visible: true, sort_order: 0, created_at: "2026-12-03T00:00:00Z" },
      { id: "hidden", visible: false, sort_order: 1, created_at: "2026-12-03T00:00:00Z" },
    ];
    expect(publicTransformationRows(rows).map((row) => row.id)).toEqual(["visible"]);
  });

  it("keeps the order chosen by Sabrine", () => {
    const rows = [
      { id: "second", visible: true, sort_order: 2, created_at: "2026-12-03T00:00:00Z" },
      { id: "first", visible: true, sort_order: 1, created_at: "2026-12-03T00:00:00Z" },
    ];
    expect(publicTransformationRows(rows).map((row) => row.id)).toEqual(["first", "second"]);
  });

  it("filters eyebrow and lip transformations independently", () => {
    const base = { caption: null, sortOrder: 0, visible: true, createdAt: "2026-12-03", imageUrl: "image", afterImageUrl: null };
    const items: Transformation[] = [
      { ...base, id: "brow", category: "sobrancelha" },
      { ...base, id: "lips", category: "labial" },
    ];
    expect(filterTransformations(items, "todas")).toHaveLength(2);
    expect(filterTransformations(items, "sobrancelha").map((item) => item.id)).toEqual(["brow"]);
    expect(filterTransformations(items, "labial").map((item) => item.id)).toEqual(["lips"]);
  });
});

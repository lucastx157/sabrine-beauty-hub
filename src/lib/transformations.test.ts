import { describe, expect, it } from "vitest";
import { filterTransformations, publicTransformationImageRows, publicTransformationRows, type Transformation } from "./transformations";

describe("public transformation gallery", () => {
  const id = "bc9a8a62-a6aa-4bc9-8f08-6b6bfaeeb875";
  const imageRow = {
    id, visible: true, sort_order: 0, created_at: "2026-12-03T00:00:00Z",
    image_path: `${id}/principal.webp`, after_image_path: `${id}/depois.webp`,
  };

  it("authorizes only registered before and after images for public signing", () => {
    expect(publicTransformationImageRows([imageRow])).toEqual([imageRow]);
    const singleImage = { ...imageRow, after_image_path: null };
    expect(publicTransformationImageRows([singleImage])).toEqual([singleImage]);
  });

  it("never authorizes hidden images for public signing", () => {
    expect(publicTransformationImageRows([{ ...imageRow, visible: false }])).toEqual([]);
  });

  it("rejects paths pointing to another transformation or unregistered files", () => {
    expect(publicTransformationImageRows([
      { ...imageRow, image_path: "another-id/principal.webp" },
      { ...imageRow, after_image_path: "another-id/depois.webp" },
      { ...imageRow, image_path: `${id}/private.webp` },
      { ...imageRow, id: "../private" },
    ])).toEqual([]);
  });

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

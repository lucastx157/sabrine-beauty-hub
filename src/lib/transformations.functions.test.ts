import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Database } from "@/integrations/supabase/types";

const mocks = vi.hoisted(() => ({
  read: vi.fn(),
  sign: vi.fn(),
  publicSign: vi.fn(),
  visibleFilter: vi.fn(),
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: () => builder,
      inputValidator: () => builder,
      handler: <T,>(handler: () => T) => handler,
    };
    return builder;
  },
  createMiddleware: () => ({ middleware: () => ({ server: () => ({}) }) }),
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => {
    const query = {
      select: () => query,
      eq: (...args: unknown[]) => { mocks.visibleFilter(...args); return query; },
      order: () => query,
      limit: mocks.read,
    };
    return {
      from: () => query,
      storage: { from: () => ({ createSignedUrl: mocks.publicSign }) },
    };
  },
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { storage: { from: () => ({ createSignedUrl: mocks.sign }) } },
}));

import { listPublicTransformations } from "./transformations.functions";

type Row = Database["public"]["Tables"]["micropigmentation_transformations"]["Row"];
const id = "bc9a8a62-a6aa-4bc9-8f08-6b6bfaeeb875";
const row: Row = {
  id, image_path: `${id}/principal.webp`, after_image_path: `${id}/depois.webp`,
  category: "sobrancelha", caption: null, sort_order: 0, visible: true,
  created_at: "2026-12-03T00:00:00Z",
};

describe("public transformation signing boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    vi.stubEnv("SUPABASE_URL", "https://storage.example.test");
    vi.stubEnv("VITE_SUPABASE_URL", "");
    mocks.sign.mockImplementation(async (path: string) => ({
      data: { signedUrl: `https://storage.example.test/${path}?token=temporary` }, error: null,
    }));
  });
  afterEach(() => vi.unstubAllEnvs());

  it("signs only the visible row's registered images without public storage access", async () => {
    mocks.read.mockResolvedValue({ data: [row], error: null });
    const result = await listPublicTransformations();
    expect(mocks.visibleFilter).toHaveBeenCalledWith("visible", true);
    expect(mocks.sign.mock.calls).toEqual([
      [`${id}/principal.webp`, 3600], [`${id}/depois.webp`, 3600],
    ]);
    expect(mocks.publicSign).not.toHaveBeenCalled();
    expect(result[0]?.imageUrl).toContain(`${id}/principal.webp?token=temporary`);
    expect(result[0]?.afterImageUrl).toContain(`${id}/depois.webp?token=temporary`);
  });

  it("cannot sign hidden rows or paths outside their registered transformation", async () => {
    mocks.read.mockResolvedValue({ data: [
      { ...row, visible: false },
      { ...row, image_path: "another-transformation/private.webp" },
      { ...row, after_image_path: "another-transformation/private.webp" },
    ], error: null });
    expect(await listPublicTransformations()).toEqual([]);
    expect(mocks.sign).not.toHaveBeenCalled();
  });
});
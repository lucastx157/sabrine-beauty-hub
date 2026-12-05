import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  parseTransformationCategory,
  publicTransformationImageRows,
  type Transformation,
} from "./transformations";

type TransformationRow = Database["public"]["Tables"]["micropigmentation_transformations"]["Row"];

const adminMiddleware = createMiddleware({ type: "function" }).middleware([requireSupabaseAuth]).server(
  async ({ context, next }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!data) throw new Response("Forbidden", { status: 403 });
    return next();
  },
);

function browserFacingUrl(signedUrl: string): string {
  const browserBase = process.env["VITE_SUPABASE_URL"];
  if (!browserBase) return signedUrl;
  const url = new URL(signedUrl);
  const base = new URL(browserBase);
  url.protocol = base.protocol;
  url.host = base.host;
  url.pathname = `${base.pathname.replace(/\/$/, "")}${url.pathname}`;
  return url.toString();
}

async function withSignedUrls(
  supabase: SupabaseClient<Database>,
  row: TransformationRow,
): Promise<Transformation> {
  const [before, after] = await Promise.all([
    supabase.storage.from("transformacoes").createSignedUrl(row.image_path, 60 * 60),
    row.after_image_path
      ? supabase.storage.from("transformacoes").createSignedUrl(row.after_image_path, 60 * 60)
      : Promise.resolve(null),
  ]);
  if (before.error || !before.data?.signedUrl || (after && (after.error || !after.data?.signedUrl))) {
    throw new Error("Não foi possível preparar as fotos da transformação.");
  }
  return {
    id: row.id,
    category: parseTransformationCategory(row.category),
    caption: row.caption,
    sortOrder: row.sort_order,
    visible: row.visible,
    createdAt: row.created_at,
    imageUrl: browserFacingUrl(before.data.signedUrl),
    afterImageUrl: after?.data?.signedUrl ? browserFacingUrl(after.data.signedUrl) : null,
  };
}

export const listPublicTransformations = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const supabase = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const { data, error } = await supabase
    .from("micropigmentation_transformations")
    .select("*")
    .eq("visible", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(100);
  if (error) throw new Error("Não foi possível carregar as transformações.");
  const publicRows = publicTransformationImageRows(data ?? []);
  if (publicRows.length === 0) return [];
  // The anon query above authorizes visibility; never accept caller-supplied paths.
  // Privileged access is limited to signing the registered public image files.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return Promise.all(publicRows.map((row) => withSignedUrls(supabaseAdmin, row)));
});

export const listAdminTransformations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminMiddleware])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("micropigmentation_transformations")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(200);
    if (error) throw new Error(error.message);
    return Promise.all((data ?? []).map((row) => withSignedUrls(context.supabase, row)));
  });

const categorySchema = z.enum(["sobrancelha", "labial"]);
const captionSchema = z.string().trim().max(160).nullable();
const uuidSchema = z.string().uuid();

export const createTransformation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminMiddleware])
  .inputValidator((data) => z.object({
    id: uuidSchema,
    imagePath: z.string(),
    category: categorySchema,
    caption: captionSchema,
  }).parse(data))
  .handler(async ({ data, context }) => {
    if (data.imagePath !== `${data.id}/principal.webp`) throw new Error("Caminho de imagem inválido.");
    const { data: last } = await context.supabase
      .from("micropigmentation_transformations")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { error } = await context.supabase.from("micropigmentation_transformations").insert({
      id: data.id,
      image_path: data.imagePath,
      category: data.category,
      caption: data.caption || null,
      sort_order: (last?.sort_order ?? -1) + 1,
      visible: true,
    });
    if (error) throw new Error(error.message);
    return { ok: true, id: data.id };
  });

export const updateTransformation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminMiddleware])
  .inputValidator((data) => z.object({
    id: uuidSchema,
    category: categorySchema,
    caption: captionSchema,
  }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("micropigmentation_transformations")
      .update({ category: data.category, caption: data.caption || null })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setTransformationAfterImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminMiddleware])
  .inputValidator((data) => z.object({ id: uuidSchema, imagePath: z.string() }).parse(data))
  .handler(async ({ data, context }) => {
    if (data.imagePath !== `${data.id}/depois.webp`) throw new Error("Caminho de imagem inválido.");
    const { error } = await context.supabase
      .from("micropigmentation_transformations")
      .update({ after_image_path: data.imagePath })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setTransformationVisibility = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminMiddleware])
  .inputValidator((data) => z.object({ id: uuidSchema, visible: z.boolean() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("micropigmentation_transformations")
      .update({ visible: data.visible })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const reorderTransformations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminMiddleware])
  .inputValidator((data) => z.object({ orderedIds: z.array(uuidSchema).min(1).max(200) }).parse(data))
  .handler(async ({ data, context }) => {
    for (const [index, id] of data.orderedIds.entries()) {
      const { error } = await context.supabase
        .from("micropigmentation_transformations")
        .update({ sort_order: index })
        .eq("id", id);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const deleteTransformation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminMiddleware])
  .inputValidator((data) => z.object({ id: uuidSchema }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: row, error: readError } = await context.supabase
      .from("micropigmentation_transformations")
      .select("image_path, after_image_path")
      .eq("id", data.id)
      .single();
    if (readError) throw new Error(readError.message);
    const { error } = await context.supabase
      .from("micropigmentation_transformations")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    await context.supabase.storage.from("transformacoes").remove(
      [row.image_path, row.after_image_path].filter((path): path is string => Boolean(path)),
    );
    return { ok: true };
  });

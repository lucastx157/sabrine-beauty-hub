import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Avisos por dia da agenda. Ficam em `app_config` com a chave `aviso_dia:AAAA-MM-DD`,
 * para não exigir tabela nova. A Sabrine escreve no /admin; as clientes leem na agenda.
 */
const PREFIX = "aviso_dia:";

const getAdminClient = async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
};

const adminMiddleware = createMiddleware({ type: "function" })
  .middleware([requireSupabaseAuth])
  .server(async ({ context, next }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!data) throw new Response("Forbidden", { status: 403 });
    return next();
  });

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Leitura pública: só devolve o texto dos avisos, nada além disso. */
export const listDayNotices = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ from: dateSchema, to: dateSchema }).parse(data))
  .handler(async ({ data }) => {
    const supabaseAdmin = await getAdminClient();
    const { data: rows, error } = await supabaseAdmin
      .from("app_config")
      .select("key, value")
      .gte("key", `${PREFIX}${data.from}`)
      .lte("key", `${PREFIX}${data.to}`)
      .like("key", `${PREFIX}%`);
    if (error) throw new Error("Não foi possível carregar os avisos.");
    const notices: Record<string, string> = {};
    for (const row of rows ?? []) {
      const text = row.value.trim();
      if (text) notices[row.key.slice(PREFIX.length)] = text;
    }
    return notices;
  });

export const saveDayNotice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminMiddleware])
  .inputValidator((data) =>
    z.object({ date: dateSchema, text: z.string().trim().max(280) }).parse(data),
  )
  .handler(async ({ data }) => {
    const supabaseAdmin = await getAdminClient();
    const key = `${PREFIX}${data.date}`;
    if (!data.text) {
      const { error } = await supabaseAdmin.from("app_config").delete().eq("key", key);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    const { error } = await supabaseAdmin
      .from("app_config")
      .upsert(
        { key, value: data.text, updated_at: new Date().toISOString() },
        { onConflict: "key" },
      );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

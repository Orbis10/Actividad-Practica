import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Método no permitido" }, 405);
  }

  try {
    const body = await request.json();
    const usuario = typeof body?.usuario === "string" ? body.usuario.trim().toLowerCase() : "";
    const contrasena = typeof body?.contrasena === "string" ? body.contrasena : "";

    if (!/^[a-z0-9._-]{3,40}$/.test(usuario) || contrasena.length < 6 || contrasena.length > 128) {
      return jsonResponse({ error: "Credenciales inválidas" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const publishableKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !publishableKey || !serviceRoleKey) {
      console.error("Falta configurar SUPABASE_URL, SUPABASE_ANON_KEY o SUPABASE_SERVICE_ROLE_KEY.");
      return jsonResponse({ error: "Servicio de autenticación no configurado" }, 500);
    }

    // La clave privilegiada solo se usa en esta función del servidor.
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: account, error: lookupError } = await adminClient
      .from("usuarios_login")
      .select("email")
      .eq("usuario", usuario)
      .maybeSingle();

    if (lookupError || !account?.email) {
      return jsonResponse({ error: "Credenciales inválidas" }, 401);
    }

    // Supabase Auth comprueba la contraseña. No se almacena en usuarios_login.
    const authClient = createClient(supabaseUrl, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: authData, error: authError } = await authClient.auth.signInWithPassword({
      email: account.email,
      password: contrasena,
    });

    if (authError || !authData.session) {
      return jsonResponse({ error: "Credenciales inválidas" }, 401);
    }

    return jsonResponse({
      session: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
      },
    });
  } catch (error) {
    console.error("Error interno al validar el inicio de sesión:", error);
    return jsonResponse({ error: "No fue posible procesar la solicitud" }, 500);
  }
});

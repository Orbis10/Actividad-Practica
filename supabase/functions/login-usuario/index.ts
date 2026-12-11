import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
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
    const usuario = typeof body.usuario === "string" ? body.usuario.trim().toLowerCase() : "";
    const contrasena = typeof body.contrasena === "string" ? body.contrasena : "";

    if (!/^[a-z0-9._-]{3,40}$/.test(usuario) || contrasena.length < 6 || contrasena.length > 128) {
      return jsonResponse({ error: "Credenciales inválidas" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const secretKeysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
    const publishableKeysRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
    const secretKey = secretKeysRaw
      ? JSON.parse(secretKeysRaw).default
      : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const publishableKey = publishableKeysRaw
      ? JSON.parse(publishableKeysRaw).default
      : Deno.env.get("SUPABASE_ANON_KEY");

    if (!supabaseUrl || !secretKey || !publishableKey) {
      console.error("Falta configurar una variable de entorno de Supabase.");
      return jsonResponse({ error: "Servicio de autenticación no configurado" }, 500);
    }

    // Esta consulta privilegiada solo ocurre en el servidor. La tabla tiene RLS
    // y no concede acceso a anon ni authenticated.
    const adminClient = createClient(supabaseUrl, secretKey, {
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

    // La contraseña la verifica Supabase Auth; nunca se almacena en esta tabla.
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

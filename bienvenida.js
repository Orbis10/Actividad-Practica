const SUPABASE_URL = "https://hypxybgvxvpwfqflijty.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x6A2XiGzM9F2Qlk9xwBUvA_UK3HoJJz";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

async function comprobarSesion() {
    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) {
        window.location.replace("index.html");
        return;
    }

    const nombre = data.user.user_metadata?.usuario || data.user.email || "Usuario";
    document.getElementById("usuario-bienvenida").textContent = nombre;
}

document.getElementById("cerrar-sesion").addEventListener("click", async () => {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
        console.error("No se pudo cerrar la sesión:", error);
        return;
    }
    window.location.replace("index.html");
});

comprobarSesion();
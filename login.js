// Configuración pública del proyecto. La publishable key puede estar en el navegador;
// nunca coloques aquí una secret key ni una service_role key.
const SUPABASE_URL = "https://hypxybgvxvpwfqflijty.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x6A2XiGzM9F2Qlk9xwBUvA_UK3HoJJz";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

const form = document.getElementById("login-form");
const usuarioInput = document.getElementById("usuario");
const passwordInput = document.getElementById("contrasena");
const mensaje = document.getElementById("login-mensaje");
const boton = document.getElementById("login-submit");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    mensaje.textContent = "";
    mensaje.className = "form-message";

    if (!form.reportValidity()) return;

    const usuario = usuarioInput.value.trim().toLowerCase();
    const contrasena = passwordInput.value;

    boton.disabled = true;
    boton.textContent = "Validando...";

    try {
        // La función resuelve el nombre de usuario en el servidor y valida
        // la contraseña con Supabase Auth. No se consulta la tabla desde el navegador.
        const { data, error } = await supabaseClient.functions.invoke("login-usuario", {
            body: { usuario, contrasena }
        });

        if (error || !data?.session?.access_token || !data?.session?.refresh_token) {
            throw new Error("Credenciales inválidas");
        }

        const { error: sessionError } = await supabaseClient.auth.setSession({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token
        });

        if (sessionError) throw sessionError;

        window.location.assign("bienvenida.html");
    } catch (error) {
        console.error("Error de inicio de sesión:", error);
        mensaje.textContent = "Usuario o contraseña inválidos. Verifica los datos e inténtalo de nuevo.";
        mensaje.classList.add("error");
        passwordInput.value = "";
        passwordInput.focus();
    } finally {
        boton.disabled = false;
        boton.textContent = "Enviar";
    }
});
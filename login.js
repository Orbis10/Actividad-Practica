// Configuración pública de Supabase. La publishable key puede utilizarse
// en el navegador; nunca coloques aquí una secret key o service_role key.
const SUPABASE_URL = "https://hypxybgvxvpwfqflijty.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x6A2XiGzM9F2Qlk9xwBUvA_UK3HoJJz";

const form = document.getElementById("login-form");
const correoInput = document.getElementById("correo");
const passwordInput = document.getElementById("contrasena");
const mensaje = document.getElementById("login-mensaje");
const boton = document.getElementById("login-submit");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    mensaje.textContent = "";
    mensaje.className = "form-message";

    if (!form.reportValidity()) return;

    boton.disabled = true;
    boton.textContent = "Verificando...";

    try {
        // Comprobar primero que la librería CDN se haya cargado correctamente.
        if (!window.supabase || typeof window.supabase.createClient !== "function") {
            throw new Error("SUPABASE_LIBRARY_UNAVAILABLE");
        }

        const supabaseClient = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_PUBLISHABLE_KEY
        );

        // Supabase Auth comprueba que el usuario exista y que la contraseña
        // corresponda. No se consulta una tabla pública ni se almacena la clave.
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: correoInput.value.trim(),
            password: passwordInput.value
        });

        if (error) {
            console.error("Error de autenticación de Supabase:", error);
            const codigo = (error.code || "").toLowerCase();
            const detalle = (error.message || "").toLowerCase();

            if (
                codigo === "invalid_credentials" ||
                detalle.includes("invalid login credentials")
            ) {
                mensaje.textContent = "Correo o contraseña incorrectos. Verifica tus datos e inténtalo nuevamente.";
            } else if (
                error.name === "AuthRetryableFetchError" ||
                error instanceof TypeError ||
                detalle.includes("failed to fetch") ||
                detalle.includes("network")
            ) {
                mensaje.textContent = "No fue posible conectar con Supabase. Comprueba tu conexión a Internet e inténtalo nuevamente.";
            } else if (codigo === "email_not_confirmed") {
                mensaje.textContent = "Debes confirmar tu correo electrónico antes de iniciar sesión.";
            } else {
                mensaje.textContent = "Supabase no pudo validar el inicio de sesión. Inténtalo más tarde.";
            }

            mensaje.classList.add("error");
            passwordInput.value = "";
            passwordInput.focus();
            return;
        }

        if (!data.user || !data.session) {
            throw new Error("AUTH_SESSION_NOT_CREATED");
        }

        window.location.assign("bienvenida.html");
    } catch (error) {
        console.error("Error al conectar o iniciar sesión:", error);

        if (error.message === "SUPABASE_LIBRARY_UNAVAILABLE") {
            mensaje.textContent = "No se pudo cargar la librería de Supabase. Revisa tu conexión a Internet y recarga la página.";
        } else {
            mensaje.textContent = "Ocurrió un problema al conectar con el servicio de inicio de sesión. Inténtalo nuevamente.";
        }

        mensaje.classList.add("error");
        passwordInput.value = "";
        passwordInput.focus();
    } finally {
        boton.disabled = false;
        boton.textContent = "Enviar";
    }
});

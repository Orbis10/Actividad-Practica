// Cliente de Supabase: URL y publishable key del proyecto.
// La publishable key está diseñada para usarse en el navegador.
// Nunca incluir aquí una secret key ni una service_role key.
const SUPABASE_URL = "https://hypxybgvxvpwfqflijty.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x6A2XiGzM9F2Qlk9xwBUvA_UK3HoJJz";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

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
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: correoInput.value.trim(),
            password: passwordInput.value
        });

        if (error || !data.user || !data.session) {
            throw new Error("Credenciales incorrectas");
        }

        window.location.assign("bienvenida.html");
    } catch (error) {
        console.error("No fue posible iniciar sesión:", error);
        mensaje.textContent = "Correo o contraseña incorrectos. Inténtalo nuevamente.";
        mensaje.classList.add("error");
        passwordInput.value = "";
        passwordInput.focus();
    } finally {
        boton.disabled = false;
        boton.textContent = "Enviar";
    }
});

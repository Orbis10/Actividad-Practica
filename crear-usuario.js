// Usa el mismo proyecto Supabase de la actividad.
const SUPABASE_URL = "https://hypxybgvxvpwfqflijty.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x6A2XiGzM9F2Qlk9xwBUvA_UK3HoJJz";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const form = document.getElementById("registro-form");
const correo = document.getElementById("registro-correo");
const contrasena = document.getElementById("registro-contrasena");
const mensaje = document.getElementById("registro-mensaje");
const boton = document.getElementById("registro-submit");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    mensaje.textContent = "";
    mensaje.className = "form-message";
    if (!form.reportValidity()) return;

    boton.disabled = true;
    boton.textContent = "Creando cuenta...";
    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email: correo.value.trim(),
            password: contrasena.value
        });
        if (error) throw error;

        mensaje.classList.add("success");
        mensaje.textContent = data.session
            ? "¡Cuenta creada! Ya puedes iniciar sesión."
            : "Registro recibido. Revisa tu correo para confirmar la cuenta y después inicia sesión.";
        form.reset();
    } catch (error) {
        console.error("Error al crear usuario:", error);
        mensaje.classList.add("error");
        mensaje.textContent = error.message || "No fue posible crear la cuenta. Inténtalo nuevamente.";
    } finally {
        boton.disabled = false;
        boton.textContent = "Crear cuenta";
    }
});
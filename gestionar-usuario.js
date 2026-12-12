// Operaciones seguras sobre la cuenta actualmente autenticada.
const SUPABASE_URL = "https://hypxybgvxvpwfqflijty.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x6A2XiGzM9F2Qlk9xwBUvA_UK3HoJJz";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const sesionTexto = document.getElementById("sesion-actual");
const form = document.getElementById("actualizar-form");
const correo = document.getElementById("nuevo-correo");
const contrasena = document.getElementById("nueva-contrasena");
const mensaje = document.getElementById("actualizar-mensaje");
const boton = document.getElementById("actualizar-submit");

async function cargarCuenta() {
    const { data, error } = await supabaseClient.auth.getUser();
    if (error || !data.user) {
        sesionTexto.classList.add("error");
        sesionTexto.textContent = "No hay una sesión activa. Primero inicia sesión.";
        form.hidden = true;
        return;
    }
    sesionTexto.textContent = "Cuenta conectada: " + data.user.email;
    correo.value = data.user.email || "";
}

cargarCuenta();

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    mensaje.textContent = "";
    mensaje.className = "form-message";
    const cambios = {};
    if (correo.value.trim()) cambios.email = correo.value.trim();
    if (contrasena.value) cambios.password = contrasena.value;
    if (!Object.keys(cambios).length) {
        mensaje.textContent = "Escribe un correo nuevo o una contraseña nueva.";
        return;
    }

    boton.disabled = true;
    boton.textContent = "Actualizando...";
    try {
        const { data, error } = await supabaseClient.auth.updateUser(cambios);
        if (error) throw error;
        mensaje.classList.add("success");
        mensaje.textContent = cambios.email
            ? "Solicitud de actualización enviada. Si Supabase solicita confirmar el nuevo correo, revisa tu bandeja de entrada."
            : "Contraseña actualizada correctamente.";
        if (data.user) sesionTexto.textContent = "Cuenta conectada: " + (data.user.email || "usuario");
        contrasena.value = "";
    } catch (error) {
        console.error("Error al actualizar cuenta:", error);
        mensaje.classList.add("error");
        mensaje.textContent = error.message || "No fue posible actualizar la cuenta.";
    } finally {
        boton.disabled = false;
        boton.textContent = "Actualizar mis datos";
    }
});

document.getElementById("cerrar-sesion").addEventListener("click", async () => {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
        mensaje.classList.add("error");
        mensaje.textContent = "No se pudo cerrar la sesión.";
        return;
    }
    window.location.href = "login.html";
});
// Gestiona únicamente la cuenta autenticada. No utiliza permisos administrativos.
const SUPABASE_URL = "https://hypxybgvxvpwfqflijty.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x6A2XiGzM9F2Qlk9xwBUvA_UK3HoJJz";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const sesionTexto = document.getElementById("sesion-actual");
const form = document.getElementById("actualizar-form");
const correo = document.getElementById("nuevo-correo");
const contrasena = document.getElementById("nueva-contrasena");
const mensaje = document.getElementById("actualizar-mensaje");
const boton = document.getElementById("actualizar-submit");
let correoActual = "";

function mostrarMensaje(texto, tipo = "") {
    mensaje.textContent = texto;
    mensaje.className = "form-message";
    if (tipo) mensaje.classList.add(tipo);
}

async function cargarCuenta() {
    sesionTexto.textContent = "Comprobando sesión...";
    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) {
        sesionTexto.classList.add("error");
        sesionTexto.textContent = "No hay una sesión activa. Primero inicia sesión.";
        form.hidden = true;
        return null;
    }

    correoActual = data.user.email || "";
    correo.value = correoActual;
    sesionTexto.classList.remove("error");
    sesionTexto.textContent = "Correo actualmente confirmado: " + (correoActual || "No disponible");
    return data.user;
}

cargarCuenta().catch((error) => {
    console.error("No se pudo consultar la cuenta:", error);
    sesionTexto.classList.add("error");
    sesionTexto.textContent = "No fue posible consultar tu cuenta. Recarga la página e inténtalo de nuevo.";
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    mostrarMensaje("");

    const nuevoCorreo = correo.value.trim();
    const nuevaContrasena = contrasena.value;
    const cambiarCorreo = nuevoCorreo !== correoActual;
    const cambiarContrasena = nuevaContrasena.length > 0;

    if (!cambiarCorreo && !cambiarContrasena) {
        mostrarMensaje("No hay cambios: escribe un correo diferente o una contraseña nueva.");
        return;
    }
    if (cambiarCorreo && !correo.checkValidity()) {
        correo.reportValidity();
        return;
    }
    if (cambiarContrasena && nuevaContrasena.length < 6) {
        contrasena.setCustomValidity("La contraseña debe tener al menos 6 caracteres.");
        contrasena.reportValidity();
        contrasena.setCustomValidity("");
        return;
    }

    const cambios = {};
    if (cambiarCorreo) cambios.email = nuevoCorreo;
    if (cambiarContrasena) cambios.password = nuevaContrasena;

    boton.disabled = true;
    boton.textContent = "Procesando...";
    const resultados = [];

    try {
        const { data, error } = await supabaseClient.auth.updateUser(cambios);
        if (error) throw error;
        if (!data.user || !data.user.id) {
            throw new Error("Supabase no devolvió un usuario para confirmar la operación.");
        }

        // Consultar de nuevo al servidor. La contraseña no puede leerse de vuelta;
        // la ausencia de error en updateUser y el usuario devuelto confirman su aceptación.
        const { data: consulta, error: consultaError } = await supabaseClient.auth.getUser();
        if (consultaError) throw consultaError;
        if (!consulta.user || consulta.user.id !== data.user.id) {
            throw new Error("No fue posible verificar la cuenta después de la actualización.");
        }

        if (cambiarContrasena) {
            resultados.push("Supabase aceptó y confirmó la actualización de la contraseña. Por seguridad, no es posible mostrarla ni leerla de vuelta.");
            contrasena.value = "";
        }

        if (cambiarCorreo) {
            const correoConfirmado = consulta.user.email || "";
            if (correoConfirmado.toLowerCase() === nuevoCorreo.toLowerCase()) {
                correoActual = correoConfirmado;
                correo.value = correoConfirmado;
                resultados.push("El nuevo correo ya aparece como correo de la cuenta.");
            } else {
                // Supabase puede dejar el correo nuevo pendiente de confirmación.
                // No se declara actualizado hasta que getUser lo devuelva como correo actual.
                correoActual = correoConfirmado;
                correo.value = correoConfirmado;
                resultados.push("El cambio de correo todavía no está confirmado. Supabase mantiene como correo actual " + (correoConfirmado || "el anterior") + ". Revisa la bandeja de entrada del correo nuevo (y del anterior si tu proyecto exige ambas confirmaciones), abre el enlace de confirmación y vuelve a consultar esta página. No se ha marcado el cambio como completado.");
            }
        }

        sesionTexto.textContent = "Correo actualmente confirmado: " + (consulta.user.email || "No disponible");
        mostrarMensaje(resultados.join(" "), cambiarCorreo && (consulta.user.email || "").toLowerCase() !== nuevoCorreo.toLowerCase() ? "" : "success");
    } catch (error) {
        console.error("Error al actualizar cuenta:", error);
        mostrarMensaje(error.message || "Supabase no confirmó la actualización. Inténtalo nuevamente.", "error");
    } finally {
        boton.disabled = false;
        boton.textContent = "Actualizar mis datos";
    }
});

document.getElementById("cerrar-sesion").addEventListener("click", async () => {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
        mostrarMensaje("No se pudo cerrar la sesión: " + error.message, "error");
        return;
    }
    window.location.href = "login.html";
});

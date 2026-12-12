// Actividad práctica VI: CRUD sencillo conectado al proyecto Supabase indicado.
const SUPABASE_URL = "https://hypxybgvxvpwfqflijty.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x6A2XiGzM9F2Qlk9xwBUvA_UK3HoJJz";
const TABLA = "actividad_vi_registros";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const form = document.getElementById("crud-form");
const idInput = document.getElementById("registro-id");
const nombreInput = document.getElementById("nombre");
const correoInput = document.getElementById("correo");
const descripcionInput = document.getElementById("descripcion");
const mensaje = document.getElementById("crud-mensaje");
const lista = document.getElementById("registros");
const guardarBtn = document.getElementById("guardar-btn");

function mostrarMensaje(texto, tipo = "") {
    mensaje.textContent = texto;
    mensaje.className = "form-message" + (tipo ? " " + tipo : "");
}

function limpiarFormulario() {
    form.reset();
    idInput.value = "";
    guardarBtn.textContent = "Insertar registro";
    mostrarMensaje("");
}

function errorDeTabla(error) {
    const texto = (error.message || "").toLowerCase();
    if (texto.includes("does not exist") || texto.includes("schema cache") || texto.includes("could not find the table")) {
        return "No se encuentra la tabla " + TABLA + ". Ejecuta una sola vez el archivo actividad-vi.sql en el SQL Editor del proyecto Supabase indicado y vuelve a consultar.";
    }
    if (error.code === "42501" || texto.includes("row-level security") || texto.includes("permission denied")) {
        return "Supabase bloqueó la operación por permisos o políticas RLS. Revisa que se haya ejecutado el SQL de actividad-vi.sql.";
    }
    return error.message || "Ocurrió un error al comunicarse con Supabase.";
}

async function consultarRegistros() {
    lista.textContent = "Consultando...";
    const { data, error } = await supabaseClient
        .from(TABLA)
        .select("id, nombre, correo, descripcion, created_at")
        .order("id", { ascending: false });

    if (error) {
        lista.textContent = errorDeTabla(error);
        return;
    }
    if (!data || data.length === 0) {
        lista.textContent = "Todavía no hay registros. Puedes crear el primero con el formulario.";
        return;
    }

    lista.replaceChildren();
    data.forEach((registro) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "crud-record";

        const titulo = document.createElement("h3");
        titulo.textContent = registro.nombre;
        const correo = document.createElement("p");
        correo.textContent = registro.correo;
        const descripcion = document.createElement("p");
        descripcion.textContent = registro.descripcion;
        const fecha = document.createElement("small");
        fecha.textContent = registro.created_at ? new Date(registro.created_at).toLocaleString() : "";

        const acciones = document.createElement("div");
        acciones.className = "crud-actions";
        const seleccionar = document.createElement("button");
        seleccionar.type = "button";
        seleccionar.textContent = "Seleccionar / editar";
        seleccionar.addEventListener("click", () => {
            idInput.value = registro.id;
            nombreInput.value = registro.nombre;
            correoInput.value = registro.correo;
            descripcionInput.value = registro.descripcion;
            guardarBtn.textContent = "Actualizar registro";
            mostrarMensaje("Registro #" + registro.id + " seleccionado. Modifica los campos y pulsa Actualizar registro.", "success");
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        });

        const borrar = document.createElement("button");
        borrar.type = "button";
        borrar.className = "crud-delete";
        borrar.textContent = "Eliminar";
        borrar.addEventListener("click", () => eliminarRegistro(registro.id, registro.nombre));

        acciones.append(seleccionar, borrar);
        tarjeta.append(titulo, correo, descripcion, fecha, acciones);
        lista.append(tarjeta);
    });
}

async function eliminarRegistro(id, nombre) {
    if (!window.confirm('¿Seguro que deseas eliminar el registro "' + nombre + '"?')) return;

    const { data, error } = await supabaseClient
        .from(TABLA)
        .delete()
        .eq("id", id)
        .select("id");

    if (error) {
        mostrarMensaje("No se pudo eliminar: " + errorDeTabla(error), "error");
        return;
    }
    if (!data || data.length === 0) {
        mostrarMensaje("Supabase no confirmó el borrado de ningún registro. Puede que no exista o que las políticas no permitan eliminarlo.", "error");
        return;
    }

    if (idInput.value === String(id)) limpiarFormulario();
    mostrarMensaje("Registro eliminado correctamente.", "success");
    await consultarRegistros();
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    guardarBtn.disabled = true;
    const registro = {
        nombre: nombreInput.value.trim(),
        correo: correoInput.value.trim(),
        descripcion: descripcionInput.value.trim()
    };

    try {
        let resultado;
        if (idInput.value) {
            resultado = await supabaseClient
                .from(TABLA)
                .update(registro)
                .eq("id", Number(idInput.value))
                .select("id, nombre")
                .maybeSingle();

            if (resultado.error) throw resultado.error;
            if (!resultado.data) {
                throw new Error("No se actualizó ningún registro. Comprueba que siga existiendo y que tengas permiso para modificarlo.");
            }
            mostrarMensaje("Registro #" + resultado.data.id + " actualizado correctamente.", "success");
        } else {
            resultado = await supabaseClient
                .from(TABLA)
                .insert(registro)
                .select("id, nombre")
                .single();

            if (resultado.error) throw resultado.error;
            if (!resultado.data) throw new Error("Supabase no devolvió el registro insertado.");
            mostrarMensaje("Registro #" + resultado.data.id + " creado correctamente.", "success");
        }

        limpiarFormulario();
        await consultarRegistros();
    } catch (error) {
        mostrarMensaje(errorDeTabla(error), "error");
    } finally {
        guardarBtn.disabled = false;
        guardarBtn.textContent = idInput.value ? "Actualizar registro" : "Insertar registro";
    }
});

document.getElementById("limpiar-btn").addEventListener("click", limpiarFormulario);
document.getElementById("recargar-btn").addEventListener("click", consultarRegistros);
consultarRegistros();

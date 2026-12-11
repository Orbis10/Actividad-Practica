# Actividad práctica: formulario de acceso con correo

## Flujo de la página
1. Al abrir el proyecto con Live Server, `index.html` muestra la página personal.
2. Debajo de “Mis intereses” aparece “¿Te conozco?” y el enlace para abrir el formulario.
3. `login.html` solicita correo electrónico y contraseña.
4. `login.js` valida los datos mediante Supabase Auth (`signInWithPassword`).
5. Si las credenciales son válidas, abre `bienvenida.html`; si no, muestra un mensaje de error.
6. La página de bienvenida comprueba la sesión y permite cerrarla.

## Archivos principales
- `index.html`: página personal e inicio del sitio.
- `login.html`: formulario de acceso por correo y contraseña.
- `login.js`: conexión del formulario con Supabase Auth.
- `bienvenida.html` y `bienvenida.js`: bienvenida y comprobación de sesión.
- `presentacion.html`: compatibilidad con el enlace antiguo; redirige a `index.html`.
- `eventosPagina.js`: efectos de la página personal.
- `hojaEstilo.css`: estilos de todas las páginas.

## Conexión con Supabase
El proyecto está configurado en el código con la URL del proyecto y su publishable key. El inicio de sesión usa directamente Supabase Auth con correo y contraseña. No necesita la tabla personalizada de nombres de usuario ni la Edge Function anterior.

**Límite de comprobación:** no se ha podido verificar una conexión real, consultar la configuración del proyecto ni crear usuarios porque no hay acceso administrativo al proyecto Supabase. El código queda apuntando al proyecto indicado, pero el inicio de sesión solo funcionará con un correo que ya tenga una cuenta habilitada en Supabase Auth. No se ha creado ningún usuario ni se ha probado una autenticación real.

## Seguridad
La publishable key está diseñada para el cliente. No se debe incluir una secret key o service_role key en archivos HTML o JavaScript públicos.

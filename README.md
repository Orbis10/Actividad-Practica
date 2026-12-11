# Actividad práctica: formulario de acceso con correo

## Flujo de la página
1. Al iniciar Live Server desde `index.html`, se muestra la página personal.
2. Debajo de “Mis intereses” aparece “¿Te conozco?” y el enlace “Pulsa aquí para averiguarlo”.
3. El enlace abre `login.html`, que solicita correo electrónico y contraseña.
4. `login.js` valida los datos mediante Supabase Auth (`signInWithPassword`).
5. Si las credenciales son válidas, abre `bienvenida.html`; si no, muestra un mensaje de error.
6. La página de bienvenida comprueba la sesión y permite cerrarla.
7. `presentacion.html` redirige a `index.html` para conservar el enlace antiguo sin duplicar la página.

## Archivos principales
- `index.html`: página personal e inicio del sitio.
- `login.html`: formulario de acceso por correo y contraseña.
- `login.js`: conexión del formulario con Supabase Auth.
- `bienvenida.html` y `bienvenida.js`: bienvenida y comprobación de sesión.
- `presentacion.html`: redirección a la página principal.
- `eventosPagina.js`: efectos de la página personal.
- `hojaEstilo.css`: estilos de todas las páginas.

## Conexión con Supabase
El código está configurado con la URL del proyecto y la publishable key proporcionadas. El formulario usa directamente Supabase Auth con correo y contraseña. No consulta una tabla personalizada ni necesita la función antigua de inicio de sesión por nombre de usuario.

**Estado de la conexión:** la configuración del cliente está escrita en `login.js` y `bienvenida.js`, pero no se pudo comprobar una autenticación real ni consultar el estado del proyecto. Para iniciar sesión debe existir previamente una cuenta habilitada en Supabase Auth. No se ha creado ningún usuario ni se puede asegurar que haya cuentas disponibles.

## Cómo probar con Live Server
- Para abrir el sitio desde el principio, abre `index.html` y selecciona **Open with Live Server**.
- `login.html` abre directamente el formulario porque es la página del formulario.
- `bienvenida.html` requiere una sesión válida; si se abre sin iniciar sesión, vuelve a `login.html`.
- No uses `login.html` ni `bienvenida.html` como punto de inicio cuando quieras ver la página personal.

## Seguridad
La publishable key está diseñada para el cliente. No se debe incluir una secret key o service_role key en archivos HTML o JavaScript públicos.

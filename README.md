# Actividad práctica: login con usuario y contraseña

## Requisito de la actividad
1. Mostrar un formulario con los campos **Usuario** y **Contraseña**.
2. Validar las credenciales contra Supabase/Postgres.
3. Si no coinciden, mostrar **“Usuario o contraseña inválidos”**.
4. Si son válidas, abrir la página de bienvenida.

## Archivos
- `index.html`: formulario de login (página inicial).
- `login.js`: validación del formulario, llamada a la función y apertura de bienvenida.
- `bienvenida.html` y `bienvenida.js`: página protegida por sesión y cierre de sesión.
- `hojaEstilo.css`: estilos compartidos para login, bienvenida y presentación.
- `presentacion.html` y `eventosPagina.js`: conservan la página personal original.
- `supabase/functions/login-usuario/index.ts`: busca el nombre de usuario en el servidor y valida la contraseña con Supabase Auth.
- `supabase/migrations/001_usuarios_login.sql`: crea la tabla privada que relaciona el usuario con el correo de Auth.

## Configuración obligatoria en Supabase
El código del repositorio no crea automáticamente usuarios ni despliega funciones en tu proyecto. Para que el login funcione:

1. En **Authentication > Users**, crea una cuenta con correo y contraseña. Confirma el correo si tu configuración lo exige.
2. Copia el UUID de esa cuenta y el correo asociado.
3. Ejecuta en **SQL Editor** el archivo `supabase/migrations/001_usuarios_login.sql`.
4. Registra el nombre de usuario que utilizarás (reemplaza los tres valores):
   ```sql
   insert into public.usuarios_login (id, usuario, email)
   values ('UUID-DE-AUTH-USERS', 'a10af', 'correo-de-la-cuenta@example.com');
   ```
5. Despliega la función `login-usuario` y configura sus secretos de servidor. Debe disponer de `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`. La clave `SUPABASE_SERVICE_ROLE_KEY` es privada: configúrala en los secretos de Edge Functions/CLI, nunca en HTML o JavaScript del navegador.
6. Publica el sitio y prueba con el nombre de usuario registrado y la contraseña de esa cuenta de Supabase Auth.

## Seguridad
- La publishable/anon key del navegador no sustituye una clave de servidor.
- Nunca publiques `service_role` ni una secret key en archivos que descargue el navegador.
- La tabla de asociación tiene RLS activado y no permite lecturas a `anon` ni `authenticated`.
- Las contraseñas se verifican con Supabase Auth; no se guardan en la tabla `usuarios_login`.
- La función tiene `verify_jwt = false` porque es el punto público de inicio de sesión; por eso debe validar entradas y devolver el mismo error genérico para usuario o contraseña incorrectos.

## Limitación de verificación
La conexión disponible no tiene permisos para inspeccionar ni desplegar cambios en el proyecto Supabase. Por eso, el repositorio puede quedar preparado, pero la autenticación real no se considera verificada hasta ejecutar la migración, configurar el secreto privado, desplegar la función y probar una cuenta.

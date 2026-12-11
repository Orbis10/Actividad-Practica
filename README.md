# Actividad práctica: login con usuario y contraseña

## Qué incluye
- `index.html`: formulario de inicio de sesión con los campos Usuario y Contraseña.
- `login.js`: valida el formulario y llama a la función segura de Supabase.
- `bienvenida.html` y `bienvenida.js`: muestran la bienvenida solo si existe una sesión válida y permiten cerrar sesión.
- `supabase/functions/login-usuario/index.ts`: resuelve el nombre de usuario en el servidor y valida la contraseña mediante Supabase Auth.
- `supabase/migrations/001_usuarios_login.sql`: crea la tabla privada que relaciona usuario y correo, sin guardar contraseñas.
- `presentacion.html`: conserva la página personal original.

## Configuración necesaria en Supabase
El repositorio contiene el código, pero la función y la tabla deben estar configuradas en el proyecto Supabase para que el login funcione en producción.

1. En Supabase, abre **Authentication > Users** y crea una cuenta con correo y contraseña. Confirma el correo si el proyecto lo exige.
2. Copia el UUID y el correo de esa cuenta.
3. Abre **SQL Editor** y ejecuta el contenido de `supabase/migrations/001_usuarios_login.sql`.
4. Registra el nombre de usuario asociado a la cuenta (reemplaza los valores):
   ```sql
   insert into public.usuarios_login (id, usuario, email)
   values ('UUID-DE-AUTH-USERS', 'a10af', 'correo-de-la-cuenta@example.com');
   ```
5. Instala Supabase CLI, inicia sesión y vincula el proyecto:
   ```sh
   supabase login
   supabase link --project-ref hypxybgvxvpwfqflijty
   supabase functions deploy login-usuario
   ```
   El archivo `supabase/config.toml` deja `verify_jwt = false` únicamente para esta función pública de inicio de sesión. La función valida las credenciales y no permite consultar la tabla desde el navegador.
6. Abre la página publicada. El usuario de prueba será el nombre que registraste (por ejemplo, `a10af`) y la contraseña será la que asignaste a esa cuenta en Supabase Auth.

## Seguridad
- La publishable key del navegador es pública por diseño.
- Nunca publiques una secret key ni una service_role key en archivos HTML o JavaScript.
- La tabla `usuarios_login` tiene RLS activado y no concede permisos a los roles públicos.
- Las contraseñas se validan con Supabase Auth y no se guardan en la tabla de nombres de usuario.

## Nota de verificación
No se pudo inspeccionar ni modificar la configuración del proyecto Supabase desde la conexión disponible en esta sesión. Por eso, el código queda preparado en el repositorio, pero el login real requiere completar los pasos anteriores y probarlo con una cuenta existente.

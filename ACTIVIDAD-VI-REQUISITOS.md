# Actividad práctica VI — información necesaria antes de conectar CRUD

## Estado de la revisión

El repositorio se está trabajando en la rama `correccion-login-actividad`.

La URL Supabase configurada en el frontend es:

- Proyecto esperado: `https://hypxybgvxvpwfqflijty.supabase.co`

La conexión administrativa disponible durante esta revisión solo muestra otro proyecto:

- Proyecto visible: `Orbes Mobiliarios`
- Referencia: `ycktrpnrwqvhpnebmhsn`
- URL devuelta por la conexión: `https://ycktrpnrwqvhpnebmhsn.supabase.co`

No son el mismo proyecto. La consulta administrativa del proyecto esperado fue rechazada por falta de permisos. Por eso no se inspeccionaron ni modificaron tablas: hacerlo sobre el proyecto visible podría alterar una base de datos distinta a la que usa la aplicación.

## Datos que faltan

Para conectar el CRUD de la Actividad VI sin inventar el esquema, el profesor o administrador debe proporcionar:

1. Nombre exacto de la tabla compartida y esquema (por ejemplo, `public`, si corresponde).
2. Columnas exactas, tipos de datos y cuáles son obligatorias.
3. Clave primaria y cómo se identifica un registro para seleccionarlo, actualizarlo y borrarlo.
4. Si la tabla permite acceso a `anon` o requiere iniciar sesión (`authenticated`).
5. Políticas RLS y permisos/grants para SELECT, INSERT, UPDATE y DELETE.
6. Confirmación de que la URL de proyecto configurada en el sitio corresponde a esa tabla.

## Plan de implementación al recibir el esquema

Se reutilizará una sola vista con formulario y listado:

- **Consultar:** SELECT de los campos permitidos.
- **Seleccionar:** cargar los datos del registro elegido en el formulario usando su clave primaria.
- **Insertar:** INSERT con los campos permitidos y devolver el registro creado.
- **Actualizar:** UPDATE filtrado por la clave primaria; comprobar el registro devuelto para no anunciar éxito si no se modificó ninguna fila.
- **Borrar:** DELETE filtrado por la clave primaria, con confirmación previa y comprobación del resultado.

No se usará `auth.users` como tabla CRUD ni se supondrá que la tabla de la actividad es `clientes`. Tampoco se abrirá el acceso público ni se desactivará RLS para hacer que las operaciones funcionen.

## Eliminación de una cuenta de Auth

La eliminación de usuarios de Supabase Auth requiere una operación privilegiada del lado del servidor, normalmente una Edge Function protegida que valide la sesión/identidad del solicitante antes de usar el cliente administrativo. La clave secreta o `service_role` debe permanecer como secreto del servidor y nunca incluirse en archivos HTML/JS públicos. Para desplegarla y probarla se necesita acceso al proyecto correcto y permiso para crear/desplegar funciones y configurar sus secretos.

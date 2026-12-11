-- Ejecutar en el SQL Editor del proyecto Supabase.
-- Primero crea cada cuenta en Authentication > Users y confirma su correo.
-- Luego registra su nombre de usuario y el mismo correo aquí.

create table if not exists public.usuarios_login (
    id uuid primary key references auth.users (id) on delete cascade,
    usuario text not null unique,
    email text not null unique,
    constraint usuarios_login_usuario_formato
        check (usuario = lower(usuario) and usuario ~ '^[a-z0-9._-]{3,40}$')
);

alter table public.usuarios_login enable row level security;

-- El navegador no puede consultar ni enumerar los usuarios.
revoke all on table public.usuarios_login from public, anon, authenticated;
grant select on table public.usuarios_login to service_role;

comment on table public.usuarios_login is
'Relación privada entre nombres de usuario y correos de Supabase Auth. No almacena contraseñas.';

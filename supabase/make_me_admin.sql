-- À exécuter dans Supabase -> SQL Editor -> New query -> Run
-- Rend le PREMIER compte créé (le tien) administratrice de Papote.

update public.profiles
set is_admin = true
where id = (
  select id from public.profiles order by created_at asc limit 1
);

-- Vérification : tu dois voir is_admin = true à côté de ton pseudo
select username, display_name, is_admin from public.profiles;

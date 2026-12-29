-- À coller et exécuter dans Supabase -> SQL Editor -> New query -> Run
-- Autorise les rôles anon / authenticated à utiliser les tables (la sécurité reste assurée par RLS !)

grant usage on schema public to anon, authenticated;

grant select on public.categories to anon, authenticated;
grant select on public.challenges to anon, authenticated;
grant insert, update, delete on public.challenges to authenticated;

grant select on public.profiles to anon, authenticated;
grant insert, update, delete on public.profiles to authenticated;

grant select on public.posts, public.likes, public.comments, public.follows to anon, authenticated;
grant insert, update, delete on public.posts, public.likes, public.comments, public.follows to authenticated;

grant select, insert, update, delete on public.favorites, public.notifications, public.blocks, public.reports to authenticated;

grant execute on function public.is_current_user_admin() to anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;

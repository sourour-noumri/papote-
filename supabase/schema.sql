-- ============================================================
-- PAPOTE — Schéma Supabase complet (Postgres + RLS + Storage + Realtime)
-- Colle ce script dans : Supabase Dashboard -> SQL Editor -> New query
-- Puis clique sur "Run".
-- ============================================================

-- Extensions utiles
create extension if not exists "pgcrypto";

-- 1. TABLE DES PROFILS (aucun e-mail stocké ici : les e-mails restent privés dans auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (char_length(trim(username)) >= 1),
  display_name text not null check (char_length(trim(display_name)) >= 1),
  bio text default '' check (char_length(bio) <= 280),
  avatar_url text,
  birth_date date not null check (birth_date <= (current_date - interval '13 years')),
  accepted_rules_at timestamptz not null default now(),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. TABLE DES RUBRIQUES (9 rubriques officielles de Papote)
create table if not exists public.categories (
  slug text primary key,
  label text not null,
  description text not null,
  emoji text not null,
  accent_color text not null,
  sort_order int not null default 0
);

insert into public.categories (slug, label, description, emoji, accent_color, sort_order) values
  ('makeup', 'Make-up', 'Astuces, crash-tests et routines glow', '💄', '#C2185B', 1),
  ('robes-tendance', 'Robes tendance', 'Coupes de saison et looks à copier', '👗', '#6A1B4D', 2),
  ('couleurs', 'Couleurs', 'Harmonies, colorimétrie et palettes', '🎨', '#AD1457', 3),
  ('recettes', 'Recettes', 'Soins maison et douceurs healthy', '🍯', '#8E2457', 4),
  ('look-du-jour', 'Look du jour', 'Montre ta tenue et inspire la team', '✨', '#B81D5A', 5),
  ('achat-recent', 'Achat récent', 'Tes derniers coups de cœur shopping', '🛍️', '#7B1F54', 6),
  ('bon-plan', 'Bon plan', 'Pépites abordables et promos vérifiées', '💌', '#D81B60', 7),
  ('photo-video', 'Photo/Vidéo', 'Tutos express, GRWM et coulisses', '🎬', '#5E1A49', 8),
  ('potins-infos', 'Potins & infos', 'Actus beauté, sorties et papotages', '💬', '#9C1F58', 9)
on conflict (slug) do nothing;

-- 3. TABLE DES PUBLICATIONS
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  category_slug text not null references public.categories(slug),
  title text not null check (char_length(title) between 2 and 120),
  content text not null check (char_length(content) between 1 and 5000),
  media_urls text[] not null default '{}',
  media_type text not null default 'none' check (media_type in ('none', 'image', 'video')),
  is_sponsored boolean not null default false,
  sponsor_label text,
  is_weekly_look_candidate boolean not null default false,
  weekly_look_consent boolean not null default false,
  is_featured_cover boolean not null default false,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_posts_created_at on public.posts(created_at desc);
create index if not exists idx_posts_category on public.posts(category_slug);
create index if not exists idx_posts_author on public.posts(author_id);

-- 4. TABLE DES J'AIME (visibles par toutes avec la liste des personnes)
create table if not exists public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 5. TABLE DES COMMENTAIRES ET RÉPONSES
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1500),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_comments_post on public.comments(post_id, created_at asc);

-- 6. TABLE DES ABONNEMENTS
create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- 7. TABLE DES FAVORIS
create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

-- 8. TABLE DES NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('like', 'comment', 'reply', 'mention', 'follow', 'weekly_look')),
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient on public.notifications(recipient_id, created_at desc);

-- 9. TABLE DES BLOCAGES
create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

-- 10. TABLE DES SIGNALEMENTS (modération)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post', 'comment', 'profile')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed', 'actioned')),
  admin_note text,
  created_at timestamptz not null default now()
);

-- 11. TABLE DU DÉFI DE LA SEMAINE
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  hashtag text not null,
  starts_at date not null,
  ends_at date not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Fonction utilitaire : vérifier si l'utilisatrice connectée est admin
create or replace function public.is_current_user_admin()
returns boolean
language sql
security definer
stable
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- Trigger updated_at sur posts
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_posts_updated_at on public.posts;
create trigger trg_posts_updated_at
  before update on public.posts
  for each row execute function public.touch_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS) — Chacune ne modifie que ses propres contenus
-- ============================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.follows enable row level security;
alter table public.favorites enable row level security;
alter table public.notifications enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.challenges enable row level security;

-- PROFILES
create policy "Profils publics lisibles" on public.profiles
  for select using (true);
create policy "Créer son propre profil" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Modifier son propre profil" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and is_admin = (select p.is_admin from public.profiles p where p.id = auth.uid()));
create policy "Supprimer son propre profil" on public.profiles
  for delete using (auth.uid() = id or public.is_current_user_admin());

-- CATEGORIES & CHALLENGES
create policy "Rubriques publiques" on public.categories for select using (true);
create policy "Défis publics" on public.challenges for select using (true);
create policy "Admin gère les défis" on public.challenges
  for all using (public.is_current_user_admin()) with check (public.is_current_user_admin());

-- POSTS
create policy "Posts visibles hors masqués" on public.posts
  for select using (
    (not is_hidden or author_id = auth.uid() or public.is_current_user_admin())
    and not exists (
      select 1 from public.blocks b
      where b.blocker_id = auth.uid() and b.blocked_id = posts.author_id
    )
  );
create policy "Publier sous son identité" on public.posts
  for insert with check (auth.uid() = author_id);
create policy "Modifier uniquement ses posts (ou admin)" on public.posts
  for update using (auth.uid() = author_id or public.is_current_user_admin());
create policy "Supprimer uniquement ses posts (ou admin)" on public.posts
  for delete using (auth.uid() = author_id or public.is_current_user_admin());

-- LIKES (visibles par toutes pour afficher la liste des personnes)
create policy "J'aime visibles par toutes" on public.likes for select using (true);
create policy "Ajouter son propre J'aime" on public.likes
  for insert with check (auth.uid() = user_id);
create policy "Retirer son propre J'aime" on public.likes
  for delete using (auth.uid() = user_id);

-- COMMENTS
create policy "Commentaires visibles hors masqués" on public.comments
  for select using (
    (not is_hidden or author_id = auth.uid() or public.is_current_user_admin())
    and not exists (
      select 1 from public.blocks b
      where b.blocker_id = auth.uid() and b.blocked_id = comments.author_id
    )
  );
create policy "Commenter sous son identité" on public.comments
  for insert with check (auth.uid() = author_id);
create policy "Modifier son propre commentaire" on public.comments
  for update using (auth.uid() = author_id or public.is_current_user_admin());
create policy "Supprimer son propre commentaire (ou admin)" on public.comments
  for delete using (auth.uid() = author_id or public.is_current_user_admin());

-- FOLLOWS
create policy "Abonnements visibles" on public.follows for select using (true);
create policy "S'abonner soi-même" on public.follows
  for insert with check (auth.uid() = follower_id);
create policy "Se désabonner soi-même" on public.follows
  for delete using (auth.uid() = follower_id);

-- FAVORITES (privés à chaque utilisatrice)
create policy "Voir ses propres favoris" on public.favorites
  for select using (auth.uid() = user_id);
create policy "Ajouter ses favoris" on public.favorites
  for insert with check (auth.uid() = user_id);
create policy "Retirer ses favoris" on public.favorites
  for delete using (auth.uid() = user_id);

-- NOTIFICATIONS (privées)
create policy "Voir ses notifications" on public.notifications
  for select using (auth.uid() = recipient_id);
create policy "Créer une notification via une action" on public.notifications
  for insert with check (auth.uid() = actor_id);
create policy "Marquer ses notifications lues" on public.notifications
  for update using (auth.uid() = recipient_id);

-- BLOCKS (privés)
create policy "Voir ses blocages" on public.blocks
  for select using (auth.uid() = blocker_id);
create policy "Bloquer une utilisatrice" on public.blocks
  for insert with check (auth.uid() = blocker_id);
create policy "Débloquer une utilisatrice" on public.blocks
  for delete using (auth.uid() = blocker_id);

-- REPORTS (utilisatrice crée, admin gère)
create policy "Créer un signalement" on public.reports
  for insert with check (auth.uid() = reporter_id);
create policy "Admin voit les signalements" on public.reports
  for select using (public.is_current_user_admin() or auth.uid() = reporter_id);
create policy "Admin modère les signalements" on public.reports
  for update using (public.is_current_user_admin());

-- ============================================================
-- STORAGE (buckets photos & vidéos)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('papote-media', 'papote-media', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('papote-avatars', 'papote-avatars', true)
on conflict (id) do nothing;

create policy "Médias lisibles publiquement" on storage.objects
  for select using (bucket_id in ('papote-media', 'papote-avatars'));

create policy "Téléverser dans son dossier média" on storage.objects
  for insert with check (
    bucket_id in ('papote-media', 'papote-avatars')
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Supprimer ses propres médias" on storage.objects
  for delete using (
    bucket_id in ('papote-media', 'papote-avatars')
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ============================================================
-- REALTIME (mises à jour instantanées)
-- ============================================================
alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.likes;
alter publication supabase_realtime add table public.comments;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.follows;

-- Exemple de fonction RPC pour supprimer son propre compte auth.users
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
as $$
begin
  if auth.uid() is null then
    raise exception 'Non authentifiée';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- Droits de base (RLS protège ensuite chaque ligne)
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.challenges, public.profiles, public.posts, public.likes, public.comments, public.follows to anon, authenticated;
grant insert, update, delete on public.challenges, public.profiles, public.posts, public.likes, public.comments, public.follows, public.favorites, public.notifications, public.blocks, public.reports to authenticated;
grant execute on function public.is_current_user_admin() to anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;


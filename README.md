# Papote — Le magazine beauté participatif et social

Magazine beauté mobile-first et installable en **PWA**, pensé en **rose framboise**, **prune** et **rose pâle**, avec **Bodoni Moda** (titres) et **DM Sans** (texte).

## Lancer le projet en local

```bash
npm install
npm run dev
```

Puis ouvre http://localhost:3000 (idéalement avec la vue téléphone dans ton navigateur ou directement sur ton mobile).

## Remplacer la photo de couverture

Remplace simplement le fichier :
`public/images/cover.jpg`
par ta propre photo (format portrait vertical 3:4 recommandé).

## Connecter Supabase (comptes, base, stockage, temps réel)

Aucune clé secrète n'est inventée dans ce projet.

1. Crée un projet gratuit sur https://supabase.com.
2. Dans **SQL Editor → New query**, colle le contenu de `supabase/schema.sql` puis clique sur **Run**.
   - Cela crée les tables (`profiles`, `categories`, `posts`, `likes`, `comments`, `follows`, `favorites`, `notifications`, `blocks`, `reports`, `challenges`).
   - Active les règles **RLS** (chacune ne modifie que ses propres contenus, e-mails privés).
   - Crée les buckets de stockage `papote-media` et `papote-avatars`.
   - Active **Realtime** pour les mises à jour instantanées.
3. Copie `.env.example` vers `.env.local` et remplis :
   - `NEXT_PUBLIC_SUPABASE_URL` (depuis **Project Settings → API**)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (depuis **Project Settings → API**)
4. *(Optionnel)* Pour activer la connexion **Google** :
   - Crée des identifiants OAuth dans https://console.cloud.google.com.
   - Ajoute l'URI de redirection fournie par Supabase dans **Authentication → Providers → Google**.

> **Astuce** : tant que `.env.local` n'est pas configuré, Papote tourne en **mode aperçu interactif** avec sauvegarde locale et synchronisation temps réel entre onglets (tu peux tester les comptes, publications, J'aime, commentaires, `@mentions`, notifications, blocages, signalements et l'espace admin immédiatement !).

## Installer comme application (PWA)

Une fois le site en ligne (en HTTPS, par exemple sur Vercel), ouvre-le sur ton téléphone :
- **iPhone (Safari)** : bouton *Partager* → *Sur l'écran d'accueil*.
- **Android (Chrome)** : menu *⋮* → *Installer l'application*.

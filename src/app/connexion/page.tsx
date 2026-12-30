"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { usePapote } from "@/components/PapoteProvider";
import { MINIMUM_AGE } from "@/lib/constants";

export default function ConnexionPage() {
  const router = useRouter();
  const {
    state,
    mode,
    currentUser,
    signInEmail,
    signUpEmail,
    signInGoogle,
    switchDemoAccount,
    signOut,
  } = usePapote();

  const [tab, setTab] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await signInEmail(email, password);
    if (res.ok) router.push("/");
    else setError(res.error || "Erreur de connexion.");
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await signUpEmail({
      email,
      password,
      username,
      displayName,
      birthDate,
      acceptedRules,
    });
    if (res.ok) router.push("/");
    else setError(res.error || "Impossible de créer le compte.");
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="text-center pt-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#665061]">
            Le magazine beauté des copines
          </p>
          <h1 className="font-editorial mt-1 text-5xl font-bold italic tracking-tight text-[#B81457]">
            Papote
          </h1>
          <p className="mx-auto mt-2 max-w-xs text-[14px] leading-relaxed text-[#665061]">
            Crée ton compte avec une adresse e-mail valide pour lire, publier et papoter en direct.
          </p>
        </div>

        <div className="mag-card rounded-3xl p-5">
          {/* Onglets */}
          <div className="mb-4 grid grid-cols-2 rounded-full bg-[#FDF2F6] p-1">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setError(null);
              }}
              className={`rounded-full py-2 text-xs font-bold transition ${
                tab === "login" ? "bg-[#C2185B] text-white" : "text-[#4A1942]"
              }`}
            >
              Connexion
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setError(null);
              }}
              className={`rounded-full py-2 text-xs font-bold transition ${
                tab === "signup" ? "bg-[#C2185B] text-white" : "text-[#4A1942]"
              }`}
            >
              Inscription
            </button>
          </div>

          {error && (
            <div className="mb-3 rounded-2xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {tab === "login" ? (
            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A1942]">E-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="camille@papote.example"
                  className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C2185B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A1942]">
                  Mot de passe
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C2185B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#C2185B] py-3 text-sm font-bold text-white shadow-md hover:bg-[#9C144A]"
              >
                Se connecter
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A1942]">
                  Prénom ou nom affiché
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ex. Sarah ✨"
                  className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C2185B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A1942]">
                  Pseudo (libre, mets ce que tu veux !)
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ex. Sarah ✨, La Reine du Gloss, lol..."
                  className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C2185B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A1942]">
                  Date de naissance ({MINIMUM_AGE} ans minimum)
                </label>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C2185B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A1942]">
                  E-mail (toujours privé, jamais affiché)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="toi@exemple.fr"
                  className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C2185B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4A1942]">
                  Mot de passe
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Au moins 6 caractères"
                  className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C2185B] focus:outline-none"
                />
              </div>
              <label className="flex cursor-pointer items-start gap-2 rounded-2xl bg-[#FDF2F6] p-3 text-xs text-[#4A1942]">
                <input
                  type="checkbox"
                  checked={acceptedRules}
                  onChange={(e) => setAcceptedRules(e.target.checked)}
                  className="mt-0.5 accent-[#C2185B]"
                />
                <span>
                  J&apos;ai au moins {MINIMUM_AGE} ans et j&apos;accepte les{" "}
                  <Link href="/regles" className="font-bold text-[#C2185B] underline">
                    règles de la communauté
                  </Link>{" "}
                  (bienveillance, zéro moquerie ni harcèlement).
                </span>
              </label>
              <button
                type="submit"
                className="w-full rounded-full bg-[#C2185B] py-3 text-sm font-bold text-white shadow-md hover:bg-[#9C144A]"
              >
                Créer mon compte 💕
              </button>
            </form>
          )}

          <div className="my-4 flex items-center gap-3 text-[11px] text-[#6E4F68]">
            <span className="h-px flex-1 bg-[#C2185B]/15" />
            <span>ou</span>
            <span className="h-px flex-1 bg-[#C2185B]/15" />
          </div>

          <button
            type="button"
            onClick={async () => {
              const res = await signInGoogle();
              if (res.ok) router.push("/");
              else setError(res.error || "Erreur Google OAuth.");
            }}
            className="w-full rounded-full border border-[#C2185B]/25 bg-white py-2.5 text-xs font-bold text-[#4A1942] transition hover:bg-[#FDF2F6]"
          >
            Continuer avec Google
          </button>
        </div>

        {/* Sélecteur pratique en mode aperçu */}
        {mode === "demo" && (
          <div className="mag-card rounded-3xl p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#4A1942]">
              Tester rapidement un compte (mode aperçu)
            </h2>
            <p className="mt-0.5 text-[11px] text-[#6E4F68]">
              Bascule d&apos;une copine à l&apos;autre pour tester les J&apos;aime, mentions, blocages et l&apos;espace admin.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {state.profiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    switchDemoAccount(p.id);
                    router.push("/");
                  }}
                  className={`flex items-center gap-2 rounded-2xl border p-2 text-left transition ${
                    currentUser?.id === p.id
                      ? "border-[#C2185B] bg-[#FCE4EC]"
                      : "border-[#C2185B]/15 bg-white hover:bg-[#FDF2F6]"
                  }`}
                >
                  <img
                    src={p.avatarUrl}
                    alt={p.displayName}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#2C1028]">
                      {p.displayName}
                    </div>
                    <div className="truncate text-[10px] text-[#C2185B]">
                      @{p.username} {p.isAdmin ? "· Admin" : ""}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            {currentUser && (
              <button
                type="button"
                onClick={signOut}
                className="mt-3 w-full rounded-full border border-[#4A1942]/20 py-2 text-xs font-semibold text-[#4A1942]"
              >
                Se déconnecter
              </button>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

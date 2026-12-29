"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Crown, ImagePlus, Video, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MentionTextarea } from "@/components/MentionTextarea";
import { usePapote } from "@/components/PapoteProvider";
import { CATEGORIES } from "@/lib/constants";
import type { MediaType } from "@/lib/types";

function PublierContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const initialRubrique = searchParams.get("rubrique") || "makeup";
  const isChallenge = searchParams.get("defi") === "1";

  const { state, currentUser, createPost, updatePost, showToast } = usePapote();
  const existingPost = editId ? state.posts.find((p) => p.id === editId) : undefined;

  const [title, setTitle] = useState("");
  const [categorySlug, setCategorySlug] = useState(
    CATEGORIES.some((c) => c.slug === initialRubrique) ? initialRubrique : "makeup"
  );
  const [content, setContent] = useState(
    isChallenge ? `${state.challenge.hashtag} ` : ""
  );
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [mediaType, setMediaType] = useState<MediaType>("none");
  const [isSponsored, setIsSponsored] = useState(false);
  const [sponsorLabel, setSponsorLabel] = useState("Partenariat / Produit offert");
  const [isWeeklyCandidate, setIsWeeklyCandidate] = useState(isChallenge);
  const [weeklyConsent, setWeeklyConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existingPost) {
      setTitle(existingPost.title);
      setCategorySlug(existingPost.categorySlug);
      setContent(existingPost.content);
      setMediaUrls(existingPost.mediaUrls);
      setMediaType(existingPost.mediaType);
      setIsSponsored(existingPost.isSponsored);
      setSponsorLabel(existingPost.sponsorLabel || "Partenariat / Produit offert");
      setIsWeeklyCandidate(existingPost.isWeeklyLookCandidate);
      setWeeklyConsent(existingPost.weeklyLookConsent);
    }
  }, [existingPost]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: "image" | "video") => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (type === "video") {
      const file = files[0];
      const url = URL.createObjectURL(file);
      setMediaUrls([url]);
      setMediaType("video");
      return;
    }

    const readers: Promise<string>[] = Array.from(files)
      .slice(0, 4)
      .map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.readAsDataURL(file);
          })
      );

    Promise.all(readers).then((results) => {
      setMediaUrls((prev) => [...prev, ...results].slice(0, 4));
      setMediaType("image");
    });
  };

  const removeMedia = (idx: number) => {
    const next = mediaUrls.filter((_, i) => i !== idx);
    setMediaUrls(next);
    if (next.length === 0) setMediaType("none");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (isWeeklyCandidate && !weeklyConsent) {
      setError("Coche la case d'accord pour proposer ton look en couverture.");
      return;
    }

    if (existingPost) {
      const res = updatePost(existingPost.id, {
        title,
        categorySlug,
        content,
        mediaUrls,
        mediaType,
        isSponsored,
        sponsorLabel,
        isWeeklyLookCandidate: isWeeklyCandidate,
        weeklyLookConsent: weeklyConsent,
      });
      if (res.ok) router.push(`/post/${existingPost.id}`);
      else setError(res.error || "Erreur lors de la modification.");
      return;
    }

    const res = createPost({
      title,
      categorySlug,
      content,
      mediaUrls,
      mediaType,
      isSponsored,
      sponsorLabel,
      isWeeklyLookCandidate: isWeeklyCandidate,
      weeklyLookConsent: weeklyConsent,
    });
    if (res.ok && res.postId) {
      router.push(`/post/${res.postId}`);
    } else {
      setError(res.error || "Impossible de publier pour le moment.");
      if (res.error) showToast(res.error);
    }
  };

  if (!currentUser) {
    return (
      <AppShell>
        <div className="mag-card rounded-3xl p-8 text-center">
          <h1 className="font-editorial text-2xl font-bold text-[#4A1942]">
            Connecte-toi pour publier ✨
          </h1>
          <p className="mt-2 text-xs text-[#6E4F68]">
            Crée ton compte en 30 secondes pour partager tes looks, astuces et bons plans avec les copines.
          </p>
          <Link
            href="/connexion"
            className="mt-5 inline-flex rounded-full bg-[#C2185B] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Me connecter / M&apos;inscrire
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="px-1">
          <h1 className="font-editorial text-3xl font-bold text-[#4A1942]">
            {existingPost ? "Modifier mon post" : "Nouvelle papote"}
          </h1>
          <p className="text-xs text-[#6E4F68]">
            Partage une photo, une vidéo, une astuce ou un bon plan avec la communauté.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mag-card space-y-4 rounded-3xl p-4">
          {error && (
            <div className="rounded-2xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Rubrique */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#4A1942]">
              Rubrique
            </label>
            <select
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2.5 text-sm font-medium text-[#2C1028] focus:border-[#C2185B] focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.emoji} {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Titre */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#4A1942]">
              Titre accrocheur
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Mon combo blush framboise pour briller ce week-end..."
              className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2.5 text-sm text-[#2C1028] placeholder:text-[#6E4F68]/60 focus:border-[#C2185B] focus:outline-none"
            />
          </div>

          {/* Contenu avec @mention */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#4A1942]">
              Ton texte (tape @ pour mentionner une copine)
            </label>
            <MentionTextarea
              value={content}
              onChange={setContent}
              rows={5}
              placeholder="Raconte-nous tout comme à ta meilleure amie..."
            />
          </div>

          {/* Médias */}
          <div>
            <div className="mb-2 flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FCE4EC] px-3.5 py-2 text-xs font-semibold text-[#C2185B] hover:bg-[#F8BBD0]/60">
                <ImagePlus className="h-4 w-4" />
                Ajouter des photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFileChange(e, "image")}
                />
              </label>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FDF2F6] px-3.5 py-2 text-xs font-semibold text-[#4A1942] ring-1 ring-[#C2185B]/20 hover:bg-[#FCE4EC]">
                <Video className="h-4 w-4" />
                Vidéo
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => handleFileChange(e, "video")}
                />
              </label>
            </div>

            {mediaUrls.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {mediaUrls.map((url, idx) => (
                  <div key={idx} className="relative overflow-hidden rounded-2xl">
                    {mediaType === "video" ? (
                      <video src={url} controls className="h-40 w-full object-cover" />
                    ) : (
                      <img src={url} alt="Aperçu" className="h-36 w-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => removeMedia(idx)}
                      className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1 text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Publicité / Partenariat */}
          <div className="rounded-2xl border border-[#C2185B]/15 bg-[#FDF2F6]/70 p-3">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs">
              <input
                type="checkbox"
                checked={isSponsored}
                onChange={(e) => setIsSponsored(e.target.checked)}
                className="mt-0.5 accent-[#C2185B]"
              />
              <span>
                <strong className="text-[#4A1942]">Publicité ou partenariat</strong>
                <span className="block text-[11px] text-[#6E4F68]">
                  Obligatoire si un produit a été offert, sponsorisé ou rémunéré.
                </span>
              </span>
            </label>
            {isSponsored && (
              <input
                type="text"
                value={sponsorLabel}
                onChange={(e) => setSponsorLabel(e.target.value)}
                placeholder="Ex. Produit offert / Partenariat rémunéré"
                className="mt-2 w-full rounded-xl border border-[#C2185B]/20 bg-white px-3 py-1.5 text-xs focus:border-[#C2185B] focus:outline-none"
              />
            )}
          </div>

          {/* Candidature Look de la semaine avec accord explicite */}
          <div className="rounded-2xl border border-[#C2185B]/15 bg-[#FDF2F6]/70 p-3 space-y-2">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs">
              <input
                type="checkbox"
                checked={isWeeklyCandidate}
                onChange={(e) => setIsWeeklyCandidate(e.target.checked)}
                className="mt-0.5 accent-[#C2185B]"
              />
              <span>
                <strong className="inline-flex items-center gap-1 text-[#4A1942]">
                  <Crown className="h-3.5 w-3.5 text-[#C2185B]" />
                  Proposer pour le « Look de la semaine »
                </strong>
                <span className="block text-[11px] text-[#6E4F68]">
                  L&apos;équipe ne mettra jamais ton look en couverture sans ton accord.
                </span>
              </span>
            </label>
            {isWeeklyCandidate && (
              <label className="flex cursor-pointer items-start gap-2 pl-6 text-[11px] text-[#4A1942]">
                <input
                  type="checkbox"
                  checked={weeklyConsent}
                  onChange={(e) => setWeeklyConsent(e.target.checked)}
                  className="mt-0.5 accent-[#C2185B]"
                />
                <span>
                  J&apos;accepte que ma photo et mon pseudo soient mis en avant sur la couverture de Papote.
                </span>
              </label>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#C2185B] py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#9C144A]"
          >
            {existingPost ? "Enregistrer les modifications" : "Publier sur Papote ✨"}
          </button>
        </form>
      </div>
    </AppShell>
  );
}

export default function PublierPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FDF2F6] text-sm text-[#4A1942]">
          Chargement...
        </div>
      }
    >
      <PublierContent />
    </Suspense>
  );
}

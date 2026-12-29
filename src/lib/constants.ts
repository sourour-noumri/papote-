import { Category } from "./types";

export const MINIMUM_AGE = 13;

export const MAGAZINE_ISSUE = {
  number: "N° 01",
  monthLabel: "DÉCEMBRE 2026 — JANVIER 2027",
  seasonLine: "SPÉCIAL ÉCLAT & ROBES DE FÊTE",
  coverTitle: "Le glow framboise qui met tout le monde d'accord",
  coverSubtitle:
    "Les 9 rubriques préférées des copines, des looks à croquer et nos vraies pépites sans filtre.",
};

export const CATEGORIES: Category[] = [
  {
    slug: "makeup",
    label: "Make-up",
    description: "Astuces, crash-tests et routines glow",
    emoji: "💄",
    accentColor: "#C2185B",
    sortOrder: 1,
  },
  {
    slug: "robes-tendance",
    label: "Robes tendance",
    description: "Coupes de saison et looks à copier",
    emoji: "👗",
    accentColor: "#6A1B4D",
    sortOrder: 2,
  },
  {
    slug: "couleurs",
    label: "Couleurs",
    description: "Harmonies, colorimétrie et palettes",
    emoji: "🎨",
    accentColor: "#AD1457",
    sortOrder: 3,
  },
  {
    slug: "recettes",
    label: "Recettes",
    description: "Soins maison et douceurs healthy",
    emoji: "🍯",
    accentColor: "#8E2457",
    sortOrder: 4,
  },
  {
    slug: "look-du-jour",
    label: "Look du jour",
    description: "Montre ta tenue et inspire la team",
    emoji: "✨",
    accentColor: "#B81D5A",
    sortOrder: 5,
  },
  {
    slug: "achat-recent",
    label: "Achat récent",
    description: "Tes derniers coups de cœur shopping",
    emoji: "🛍️",
    accentColor: "#7B1F54",
    sortOrder: 6,
  },
  {
    slug: "bon-plan",
    label: "Bon plan",
    description: "Pépites abordables et promos vérifiées",
    emoji: "💌",
    accentColor: "#D81B60",
    sortOrder: 7,
  },
  {
    slug: "photo-video",
    label: "Photo/Vidéo",
    description: "Tutos express, GRWM et coulisses",
    emoji: "🎬",
    accentColor: "#5E1A49",
    sortOrder: 8,
  },
  {
    slug: "potins-infos",
    label: "Potins & infos",
    description: "Actus beauté, sorties et papotages",
    emoji: "💬",
    accentColor: "#9C1F58",
    sortOrder: 9,
  },
];

export const COMMUNITY_RULES = [
  {
    title: "Bienveillance avant tout",
    text: "Papote est un salon entre copines : zéro moquerie, zéro jugement sur le corps, le style, le maquillage ou le budget de chacune.",
  },
  {
    title: "Tolérance zéro contre le harcèlement",
    text: "Les attaques personnelles, messages méchants, rumeurs blessantes ou discriminations entraînent la suppression immédiate du contenu et du compte.",
  },
  {
    title: "Transparence sur les partenariats",
    text: "Tout contenu sponsorisé, offert ou rémunéré doit cocher la case « Publicité / Partenariat » pour rester clairement identifiable.",
  },
  {
    title: "Vie privée & consentement",
    text: "Ne partage jamais l'adresse, l'e-mail ou la photo d'une autre personne sans son accord. Le « Look de la semaine » n'est mis en couverture qu'avec l'accord explicite de son autrice.",
  },
  {
    title: "Âge minimum & sécurité",
    text: "L'inscription est réservée aux personnes d'au moins 13 ans. Utilise les boutons « Signaler » et « Bloquer » à tout moment si quelque chose te met mal à l'aise.",
  },
];

export function getCategory(slug: string): Category {
  return CATEGORIES.find((c) => c.slug === slug) ?? CATEGORIES[0];
}

export function extractMentions(text: string): string[] {
  const matches = text.match(/@([a-zA-Z0-9_]{3,24})/g) ?? [];
  return Array.from(new Set(matches.map((m) => m.slice(1).toLowerCase())));
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "À l'instant";
  if (diffSec < 3600) return `Il y a ${Math.floor(diffSec / 60)} min`;
  if (diffSec < 86400) return `Il y a ${Math.floor(diffSec / 3600)} h`;
  if (diffSec < 604800) return `Il y a ${Math.floor(diffSec / 86400)} j`;
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
}

export function calculateAge(birthDate: string): number {
  const today = new Date();
  const dob = new Date(birthDate);
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { COMMUNITY_RULES } from "@/lib/constants";

export default function ReglesPage() {
  return (
    <AppShell>
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A1942] hover:text-[#C2185B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour au magazine
        </Link>

        <div className="rounded-3xl bg-gradient-to-br from-[#C2185B] to-[#4A1942] p-5 text-white shadow-lg">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F8BBD0]">
            Charte de la communauté
          </div>
          <h1 className="font-editorial mt-1 text-3xl font-bold leading-tight">
            Les règles d&apos;or de Papote
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#FCE4EC]">
            Pour que chacune se sente libre, respectée et en sécurité comme dans un salon entre amies.
          </p>
        </div>

        <div className="space-y-3">
          {COMMUNITY_RULES.map((rule, idx) => (
            <div key={rule.title} className="mag-card rounded-3xl p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FCE4EC] font-editorial text-sm font-bold text-[#C2185B]">
                  {idx + 1}
                </span>
                <div>
                  <h2 className="font-editorial text-lg font-bold text-[#4A1942]">{rule.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#3F233B]">{rule.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-[#C2185B]/20 bg-[#FCE4EC]/60 p-4 text-center text-xs text-[#4A1942]">
          <ShieldCheck className="mx-auto mb-1.5 h-5 w-5 text-[#C2185B]" />
          Un souci ou un contenu déplacé ? Clique sur <strong>« ••• » → Signaler</strong> ou{" "}
          <strong>Bloquer</strong> directement sur le post ou le profil concerné.
        </div>
      </div>
    </AppShell>
  );
}

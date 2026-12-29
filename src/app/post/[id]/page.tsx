"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PostCard } from "@/components/PostCard";
import { usePapote } from "@/components/PapoteProvider";

export default function PostDetailPage() {
  const params = useParams<{ id: string }>();
  const { state } = usePapote();
  const post = state.posts.find((p) => p.id === params.id);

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

        {post ? (
          <PostCard post={post} defaultShowComments />
        ) : (
          <div className="mag-card rounded-3xl p-8 text-center">
            <h1 className="font-editorial text-2xl font-bold text-[#4A1942]">
              Article introuvable
            </h1>
            <p className="mt-1 text-xs text-[#6E4F68]">
              Cette publication a peut-être été supprimée par son autrice.
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}

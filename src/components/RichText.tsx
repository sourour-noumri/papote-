"use client";

import React from "react";
import Link from "next/link";

export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/(@[a-zA-Z0-9_]{3,24})/g);
  return (
    <p className={`whitespace-pre-wrap break-words leading-relaxed ${className}`}>
      {parts.map((part, idx) => {
        if (/^@[a-zA-Z0-9_]{3,24}$/.test(part)) {
          const username = part.slice(1).toLowerCase();
          return (
            <Link
              key={idx}
              href={`/profil/${username}`}
              className="font-semibold text-[#C2185B] underline decoration-[#C2185B]/30 underline-offset-2 hover:text-[#4A1942]"
            >
              {part}
            </Link>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </p>
  );
}

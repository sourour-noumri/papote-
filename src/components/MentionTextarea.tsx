"use client";

import React, { useMemo, useRef, useState } from "react";
import { usePapote } from "./PapoteProvider";

interface MentionTextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
  maxLength?: number;
}

export function MentionTextarea({
  value,
  onChange,
  placeholder,
  rows = 3,
  className = "",
  maxLength = 5000,
}: MentionTextareaProps) {
  const { state } = usePapote();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [query, setQuery] = useState<string | null>(null);
  const [mentionStart, setMentionStart] = useState<number>(-1);

  const suggestions = useMemo(() => {
    if (query === null) return [];
    const q = query.toLowerCase();
    return state.profiles
      .filter(
        (p) =>
          p.username.toLowerCase().includes(q) ||
          p.displayName.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [query, state.profiles]);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value;
    onChange(next);
    const cursor = e.target.selectionStart ?? next.length;
    const before = next.slice(0, cursor);
    const match = before.match(/(?:^|\s)@([a-zA-Z0-9_]*)$/);
    if (match) {
      setQuery(match[1]);
      setMentionStart(cursor - match[1].length - 1);
    } else {
      setQuery(null);
      setMentionStart(-1);
    }
  };

  const selectSuggestion = (username: string) => {
    if (mentionStart < 0) return;
    const cursor = textareaRef.current?.selectionStart ?? value.length;
    const before = value.slice(0, mentionStart);
    const after = value.slice(cursor);
    const inserted = `@${username} `;
    const next = `${before}${inserted}${after}`;
    onChange(next);
    setQuery(null);
    setMentionStart(-1);
    setTimeout(() => {
      if (textareaRef.current) {
        const pos = before.length + inserted.length;
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(pos, pos);
      }
    }, 0);
  };

  return (
    <div className="relative w-full">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleInput}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        className={`w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2.5 text-sm text-[#2C1028] placeholder:text-[#6E4F68]/60 focus:border-[#C2185B] focus:outline-none focus:ring-2 focus:ring-[#C2185B]/15 ${className}`}
      />
      {suggestions.length > 0 && (
        <div className="absolute right-0 bottom-full left-0 z-30 mb-1.5 overflow-hidden rounded-2xl border border-[#C2185B]/20 bg-[#FFFAFB] shadow-xl">
          <div className="border-b border-[#C2185B]/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#6E4F68]">
            Mentionner une copine
          </div>
          {suggestions.map((profile) => (
            <button
              key={profile.id}
              type="button"
              onClick={() => selectSuggestion(profile.username)}
              className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition hover:bg-[#FDF2F6]"
            >
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="h-7 w-7 rounded-full object-cover"
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[#2C1028]">
                  {profile.displayName}
                </div>
                <div className="truncate text-[11px] text-[#C2185B]">@{profile.username}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

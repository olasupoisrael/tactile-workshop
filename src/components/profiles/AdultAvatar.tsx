// src/components/profiles/AdultAvatar.tsx
// The parent/teacher profile picture, with an optional padlock badge.
"use client";

import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { LockIcon } from "@/components/nav/settings-icons";
import type { AdultAvatar as AdultAvatarId } from "@/lib/role-prefs";

export function AdultAvatar({
  who,
  size,
  locked = false,
  ring = "ink",
  bg = "adire",
}: {
  who: AdultAvatarId;
  size: number;
  locked?: boolean;
  ring?: "ink" | "danfo" | "chalk";
  bg?: "adire" | "chalk" | "danfo";
}) {
  const badge = Math.max(24, Math.round(size * 0.42));
  return (
    <span className="relative inline-flex shrink-0">
      <AvatarBadge who={who} size={size} ring={ring} bg={bg} mood="happy" still />
      {locked && (
        <span
          style={{ width: badge, height: badge }}
          className="absolute -bottom-1 -right-1 rounded-full bg-adire text-chalk border-2 border-surface inline-flex items-center justify-center"
        >
          <LockIcon className="w-1/2 h-1/2" />
        </span>
      )}
    </span>
  );
}

"use client";

import { cn } from "@/lib/cn";
import type { DocumentTag } from "@/lib/types";

const AVAILABLE_TAGS: DocumentTag[] = [
  "invoice",
  "contract",
  "report",
  "compliance",
  "other",
];

export function TagPicker({
  selected,
  onChange,
}: {
  selected: DocumentTag[];
  onChange: (tags: DocumentTag[]) => void;
}) {
  function toggle(tag: DocumentTag) {
    onChange(
      selected.includes(tag)
        ? selected.filter((t) => t !== tag)
        : [...selected, tag],
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {AVAILABLE_TAGS.map((tag) => {
        const active = selected.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            onClick={() => toggle(tag)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
              active
                ? "border-indigo-500 bg-indigo-500/20 text-indigo-300"
                : "border-zinc-700 text-zinc-400 hover:border-zinc-600",
            )}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
}

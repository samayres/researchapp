"use client";

import { useTransition } from "react";
import { setActiveClient } from "@/lib/actions/clients";

export function SetActiveButton({
  clientId,
  isActive,
  className,
  label,
}: {
  clientId: string;
  isActive?: boolean;
  className?: string;
  label?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        start(() => setActiveClient(clientId));
      }}
      disabled={pending || isActive}
      className={
        className ||
        "px-3 py-1.5 rounded-md border border-border text-xs hover:bg-surface2 disabled:opacity-60"
      }
    >
      {isActive ? "Active ✓" : pending ? "…" : label || "Set active"}
    </button>
  );
}

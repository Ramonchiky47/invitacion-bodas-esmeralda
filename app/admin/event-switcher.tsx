"use client";

import { useRouter } from "next/navigation";
import type { EventRecord } from "@/lib/types";

export default function EventSwitcher({ events, selectedId }: { events: EventRecord[]; selectedId: string | null }) {
  const router = useRouter();

  return (
    <select
      value={selectedId ?? ""}
      onChange={(e) => router.push(`/admin?event=${e.target.value}`)}
      className="border border-neutral-300 rounded px-3 py-2 font-label text-sm"
    >
      {events.map((e) => (
        <option key={e.id} value={e.id}>
          {e.name}
        </option>
      ))}
    </select>
  );
}

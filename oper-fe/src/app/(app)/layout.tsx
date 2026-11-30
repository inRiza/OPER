"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Mark } from "@/components/Logo";
import { Shell } from "@/components/Shell";
import { useStore } from "@/lib/store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { ready, user, theme } = useStore();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (ready && !user) router.replace(`/masuk?next=${encodeURIComponent(path)}`);
  }, [ready, user, path, router]);

  useEffect(() => {
    if (ready) document.documentElement.dataset.theme = theme;
  }, [ready, theme]);

  if (!ready || !user)
    return (
      <div className="room-loader" role="status" aria-live="polite">
        <Mark size={44} live />
        <span>Membuka Oper…</span>
      </div>
    );
  return <Shell>{children}</Shell>;
}

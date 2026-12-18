"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Mark } from "@/components/Logo";
import { Shell } from "@/components/Shell";
import { useStore, type User } from "@/lib/store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { ready, user, theme, signOut, signIn } = useStore();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (ready && !user) router.replace(`/masuk?next=${encodeURIComponent(path)}`);
  }, [ready, user, path, router]);

  // Sesi sungguhan ada di server (cookie httpOnly). Kalau tidak valid, minta masuk ulang.
  const uid = user?.id ?? null;
  useEffect(() => {
    if (!ready || !user) return;
    let dead = false;
    fetch("/api/auth/me")
      .then(async (r) => {
        if (dead) return;
        if (r.status === 401) return signOut();
        if (!r.ok) return;
        const { user: u } = (await r.json()) as { user: Required<Pick<User, "id" | "name" | "providerId" | "interests" | "pickupPref">> };
        const same = u.providerId === (user.providerId ?? null) && u.id === user.id && u.pickupPref === (user.pickupPref ?? null) && (u.interests ?? []).join() === (user.interests ?? []).join();
        if (!same) signIn({ ...user, id: u.id, name: u.name, providerId: u.providerId, interests: u.interests, pickupPref: u.pickupPref });
      })
      .catch(() => {});
    return () => {
      dead = true;
    };
    // cek sekali per akun
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, uid]);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.theme = theme;
    // Warna bilah browser HP ikut tema app, bukan tema sistem.
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", theme === "dark" ? "#111714" : "#F5F6F2"));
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

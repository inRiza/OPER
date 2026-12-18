"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";

/** Papan Sekitar sudah dilebur: peminta ke Cari (urut terdekat), penyedia ke Inbox agen. */
export default function Feed() {
  const router = useRouter();
  const { role } = useStore();
  useEffect(() => router.replace(role === "provider" ? "/inbox" : "/search"), [role, router]);
  return <div className="page skeleton h-40 mt-6" />;
}

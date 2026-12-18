import type { Metadata } from "next";
import { Suspense } from "react";
import { Mark } from "@/components/Logo";
import { Blueprint } from "@/components/landing/Blueprint";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Masuk ke Oper" };

export default function LoginPage() {
  return (
    <main className="lp grid min-h-dvh bg-white lg:grid-cols-2">
      <Suspense>
        <LoginForm />
      </Suspense>
      <aside className="relative hidden overflow-hidden bg-hero lg:sticky lg:top-3 lg:m-3 lg:flex lg:h-[calc(100dvh-1.5rem)] lg:items-center lg:justify-center lg:self-start lg:rounded-2xl lg:p-12 xl:p-16">
        <Blueprint className="opacity-60 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
        <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#048a24] opacity-30 blur-3xl" />
        <div className="relative mx-auto max-w-md px-4 text-center text-white">
          <p className="text-balance text-[30px] font-semibold leading-snug tracking-tight xl:text-[36px]">Oper kebutuhanmu ke orang yang bisa membantu, lewat</p>
          <div className="mt-10 flex items-center justify-center gap-3 xl:mt-12">
            <Mark size={44} />
            <span className="text-[38px] font-semibold leading-none tracking-tight xl:text-[44px]">oper</span>
          </div>
        </div>
      </aside>
    </main>
  );
}

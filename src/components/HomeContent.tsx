"use client";

import Image from "next/image";
import Link from "next/link";
import { KeyStats } from "./KeyStats";

export function HomeContent() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <nav
        className="mb-4 flex flex-wrap justify-center gap-3 sm:gap-6 text-sm opacity-0 animate-[porsche-fade-up_0.5s_cubic-bezier(0.16,1,0.3,1)_0.1s_forwards]"
        style={{ animationFillMode: "forwards" }}
      >
        <Link href="/" className="font-semibold text-white hover:text-[#E31E24] transition">
          Home
        </Link>
        <Link href="/technician" className="text-[#a3a3a3] hover:text-white transition">
          Technician
        </Link>
        <Link href="/board" className="text-[#a3a3a3] hover:text-white transition">
          Porter Board
        </Link>
        <Link href="/history" className="text-[#a3a3a3] hover:text-white transition">
          Key Log
        </Link>
      </nav>
      <main className="flex flex-1 flex-col items-center justify-center space-y-6 text-center">
        <div
          className="space-y-1 opacity-0 animate-[porsche-fade-up_0.5s_cubic-bezier(0.16,1,0.3,1)_0.2s_forwards]"
          style={{ animationFillMode: "forwards" }}
        >
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            10SecondKey
          </h1>
          <p className="text-lg text-[#a3a3a3]">
            Shop key dispatch — request and track keys in seconds.
          </p>
        </div>
        <div
          className="flex w-full max-w-md flex-col gap-4 opacity-0 animate-[porsche-fade-up_0.5s_cubic-bezier(0.16,1,0.3,1)_0.3s_forwards]"
          style={{ animationFillMode: "forwards" }}
        >
          <Link
            href="/technician"
            className="rounded-2xl bg-[#E31E24] py-5 sm:py-6 px-5 sm:px-6 text-lg sm:text-xl font-bold text-white shadow-lg shadow-[#E31E24]/30 transition hover:bg-[#c4181e] hover:shadow-[#E31E24]/40 active:scale-[0.99] min-h-[48px] flex items-center justify-center"
          >
            Technician — Request Key
          </Link>
          <Link
            href="/board"
            className="rounded-2xl border-2 border-[#a3a3a3] bg-[#1a1a1a] py-5 sm:py-6 px-5 sm:px-6 text-lg sm:text-xl font-bold text-white transition hover:bg-[#262626] hover:border-white active:scale-[0.99] min-h-[48px] flex items-center justify-center"
          >
            Porter — Dispatch Board
          </Link>
        </div>
        <div
          className="opacity-0 animate-[porsche-fade-up_0.5s_cubic-bezier(0.16,1,0.3,1)_0.4s_forwards]"
          style={{ animationFillMode: "forwards" }}
        >
          <KeyStats />
        </div>
        <div
          className="pt-4 opacity-0 animate-[porsche-fade-up_0.5s_cubic-bezier(0.16,1,0.3,1)_0.5s_forwards]"
          style={{ animationFillMode: "forwards" }}
        >
          <Image
            src="/10secondcar.jpg"
            alt="You still owe me a 10 second car"
            width={480}
            height={360}
            className="mx-auto rounded-xl max-w-[280px] sm:max-w-[320px] w-full h-auto shadow-xl ring-1 ring-[#262626]"
          />
        </div>
      </main>
    </div>
  );
}

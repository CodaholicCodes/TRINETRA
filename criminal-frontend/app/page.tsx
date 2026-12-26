"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SignInButton, SignUpButton, useUser } from "@clerk/nextjs";
import {
  ArrowDown,
  ArrowRight,
  BellRing,
  BrainCircuit,
  FileSearch,
  FileText,
  Files,
  GitFork,
  History,
  LockKeyhole,
  Network,
  ScrollText,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const FEATURES = [
  {
    number: "01",
    title: "Case command",
    description:
      "Create and monitor investigations, review case status, and keep case details in one workspace.",
    href: "/dashboard",
    icon: ScrollText,
    label: "Investigations",
  },
  {
    number: "02",
    title: "Evidence library",
    description:
      "Browse case evidence and inspect processing details for submitted records and files.",
    href: "/evidence",
    icon: Files,
    label: "Evidence",
  },
  {
    number: "03",
    title: "Entity intelligence",
    description:
      "Review people, organizations, and other entities surfaced in the investigation data.",
    href: "/intelligence/entities",
    icon: BrainCircuit,
    label: "Intelligence",
  },
  {
    number: "04",
    title: "Relationship analysis",
    description:
      "Explore recorded connections between entities and the cases associated with them.",
    href: "/intelligence/relationships",
    icon: GitFork,
    label: "Connections",
  },
  {
    number: "05",
    title: "Network mapping",
    description:
      "Move from case records into visual graph analysis of connected entities.",
    href: "/graph-analysis",
    icon: Network,
    label: "Graph analysis",
  },
  {
    number: "06",
    title: "Case timelines",
    description:
      "Review investigative events in chronological order to follow how a case develops.",
    href: "/timeline",
    icon: History,
    label: "Timeline",
  },
  {
    number: "07",
    title: "Intelligence search",
    description:
      "Search across cases, people, phone numbers, locations, and evidence records.",
    href: "/search",
    icon: Search,
    label: "Search",
  },
  {
    number: "08",
    title: "Investigation reports",
    description:
      "Open reports prepared from investigation records and case information.",
    href: "/reports",
    icon: FileText,
    label: "Reporting",
  },
  {
    number: "09",
    title: "Operational alerts",
    description:
      "Review the alerts available to your investigative workspace.",
    href: "/alerts",
    icon: BellRing,
    label: "Operations",
  },
];

export default function HomePage() {
  const { user } = useUser();
  const [officerRole, setOfficerRole] = useState("Investigator");

  useEffect(() => {
    if (!user) return;

    const controller = new AbortController();
    fetch(`http://localhost:3001/api/get-user/${user.id}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load officer profile");
        return response.json();
      })
      .then((data: { user?: { role?: string } }) => {
        if (data.user?.role) setOfficerRole(data.user.role);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("Could not load officer profile:", error);
        }
      });

    return () => controller.abort();
  }, [user]);

  return (
    <div className="min-h-screen overflow-hidden bg-[#0b100e] text-[#f4f1e8] selection:bg-amber-300 selection:text-[#11140f]">
      <header className="relative z-10 border-b border-white/10 bg-[#0b100e]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Trinetra home">
            <Image
              src="/trinetra-eye.svg"
              alt="Trinetra eye emblem"
              width={64}
              height={44}
              priority
              style={{ height: "auto" }}
              className="h-auto w-9"
            />
            <span>
              <span className="block text-sm font-bold tracking-[0.2em] text-[#f4f1e8]">
                TRINETRA
              </span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.18em] text-[#a6a99d]">
                Criminal intelligence
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            <a href="#capabilities" className="text-xs text-[#b8b9af] transition hover:text-[#e3bf77]">
              Capabilities
            </a>
            <Link href="/dashboard" className="text-xs text-[#b8b9af] transition hover:text-[#e3bf77]">
              Investigations
            </Link>
            <Link href="/evidence" className="text-xs text-[#b8b9af] transition hover:text-[#e3bf77]">
              Evidence
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link
                  href="/profile"
                  className="hidden text-right sm:block"
                >
                  <span className="block text-xs font-medium text-[#f4f1e8]">
                    {user.fullName || user.firstName || "Officer"}
                  </span>
                  <span className="mt-1 block text-[10px] text-[#d3ad63]">{officerRole}</span>
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-md bg-[#c39a52] px-3.5 py-2 text-xs font-semibold text-[#17150f] transition hover:bg-[#d4b16f]"
                >
                  Open workspace <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#c39a52] px-3.5 py-2 text-xs font-semibold text-[#17150f] transition hover:bg-[#d4b16f]">
                    <LockKeyhole className="h-3.5 w-3.5" />
                    Officer sign in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="hidden cursor-pointer rounded-md border border-white/15 px-3.5 py-2 text-xs font-medium text-[#e2e0d7] transition hover:border-[#c39a52]/70 hover:text-white sm:inline-flex">
                    Request access
                  </button>
                </SignUpButton>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="relative isolate">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_76%_35%,rgba(166,127,59,0.16),transparent_38%),radial-gradient(ellipse_at_10%_70%,rgba(57,95,76,0.12),transparent_35%)]" />
          <div className="mx-auto grid min-h-[620px] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
            <div className="max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#c39a52]/30 bg-[#c39a52]/[0.08] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#e3bf77]">
                <Sparkles className="h-3.5 w-3.5" />
                A unified investigation workspace
              </div>
              <h1 className="max-w-xl text-5xl font-semibold leading-[1.06] tracking-[-0.045em] text-[#f4f1e8] sm:text-6xl lg:text-7xl">
                See the case
                <br />
                <span className="font-serif italic font-normal text-[#d2ac64]">
                  from every angle.
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-sm leading-7 text-[#b5b7ad] sm:text-base">
                TRINETRA brings investigations, evidence, entities, and
                connections into one considered workspace—helping teams follow
                the details and see how they relate.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                {user ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-md bg-[#c39a52] px-5 py-3 text-sm font-semibold text-[#17150f] transition hover:bg-[#d4b16f]"
                  >
                    Go to investigations <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <SignInButton mode="modal">
                    <button className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#c39a52] px-5 py-3 text-sm font-semibold text-[#17150f] transition hover:bg-[#d4b16f]">
                      <LockKeyhole className="h-4 w-4" />
                      Enter secure workspace
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </SignInButton>
                )}
                <a
                  href="#capabilities"
                  className="inline-flex items-center gap-2 rounded-md border border-white/15 px-5 py-3 text-sm font-medium text-[#deddd4] transition hover:border-[#c39a52]/60 hover:text-white"
                >
                  Explore capabilities <ArrowDown className="h-4 w-4" />
                </a>
              </div>
              <div className="mt-10 flex items-center gap-3 text-[10px] uppercase tracking-[0.14em] text-[#858a80]">
                <ShieldCheck className="h-4 w-4 text-[#d2ac64]" />
                Authorized access for investigative teams
              </div>
            </div>

            <div className="relative mx-auto flex w-full max-w-[500px] items-center justify-center py-4">
              <div className="absolute h-[330px] w-[330px] rounded-full border border-[#c39a52]/10 sm:h-[430px] sm:w-[430px]" />
              <div className="absolute h-[265px] w-[265px] rounded-full border border-[#c39a52]/15 sm:h-[350px] sm:w-[350px]" />
              <div className="absolute h-[205px] w-[205px] rounded-full bg-[#b88940]/[0.07] blur-3xl sm:h-[280px] sm:w-[280px]" />
              <Image
                src="/trinetra-eye.svg"
                alt="Illustrated eye emblem representing TRINETRA"
                width={320}
                height={220}
                priority
                style={{ width: "min(100%, 320px)", height: "auto" }}
                className="relative z-10 drop-shadow-[0_0_42px_rgba(195,154,82,0.22)]"
              />
              <div className="absolute left-0 top-[17%] hidden rounded-lg border border-white/10 bg-[#141a16]/90 px-4 py-3 shadow-xl backdrop-blur md:block">
                <p className="text-[9px] uppercase tracking-[0.16em] text-[#999d92]">Perspective 01</p>
                <p className="mt-1 text-xs font-medium text-[#ece8dd]">Evidence & records</p>
              </div>
              <div className="absolute bottom-[16%] right-0 hidden rounded-lg border border-white/10 bg-[#141a16]/90 px-4 py-3 shadow-xl backdrop-blur md:block">
                <p className="text-[9px] uppercase tracking-[0.16em] text-[#999d92]">Perspective 02</p>
                <p className="mt-1 text-xs font-medium text-[#ece8dd]">Entities & connections</p>
              </div>
              <div className="absolute bottom-[2%] left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] uppercase tracking-[0.24em] text-[#777d72]">
                Observe · connect · understand
              </div>
            </div>
          </div>
        </section>

        <section id="capabilities" className="scroll-mt-8 border-t border-white/10 bg-[#101613]">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
            <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d2ac64]">
                  TRINETRA capabilities
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#f4f1e8] sm:text-4xl">
                  The tools behind the investigation.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#a9ada2]">
                Move from a case overview to its evidence and intelligence
                connections without losing the investigative context.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ number, title, description, href, icon: Icon, label }) => (
                <Link
                  key={number}
                  href={href}
                  className="group flex min-h-[220px] flex-col rounded-lg border border-white/[0.09] bg-[#151c17] p-5 transition duration-200 hover:-translate-y-1 hover:border-[#c39a52]/45 hover:bg-[#1a211b]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-md border border-[#c39a52]/20 bg-[#c39a52]/[0.08] text-[#d2ac64]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[10px] text-[#737a70]">{number}</span>
                  </div>
                  <span className="mt-5 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#92978c]">
                    {label}
                  </span>
                  <h3 className="mt-1.5 text-base font-semibold text-[#ece9df] transition group-hover:text-[#e3bf77]">
                    {title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[#a1a69b]">{description}</p>
                </Link>
              ))}
            </div>

            <div className="mt-14 grid gap-8 border-t border-white/10 pt-8 md:grid-cols-3">
              <div className="flex gap-3">
                <FileSearch className="mt-0.5 h-4 w-4 shrink-0 text-[#d2ac64]" />
                <div>
                  <h3 className="text-xs font-semibold text-[#ece9df]">Start with the case</h3>
                  <p className="mt-1 text-xs leading-5 text-[#969b91]">
                    Open the investigation workspace to create and review case records.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Files className="mt-0.5 h-4 w-4 shrink-0 text-[#d2ac64]" />
                <div>
                  <h3 className="text-xs font-semibold text-[#ece9df]">Bring records together</h3>
                  <p className="mt-1 text-xs leading-5 text-[#969b91]">
                    Browse evidence alongside case and entity information.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Network className="mt-0.5 h-4 w-4 shrink-0 text-[#d2ac64]" />
                <div>
                  <h3 className="text-xs font-semibold text-[#ece9df]">Follow the connections</h3>
                  <p className="mt-1 text-xs leading-5 text-[#969b91]">
                    Explore relationships, timelines, and network views.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#0b100e]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-[10px] text-[#858a80] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2">
            <Image
              src="/trinetra-eye.svg"
              alt=""
              width={64}
              height={44}
              style={{ height: "auto", width: "24px" }}
            />
            <span className="font-semibold tracking-[0.16em] text-[#c6c7bb]">TRINETRA</span>
            <span className="hidden text-white/20 sm:inline">/</span>
            <span>Criminal intelligence workspace</span>
          </div>
          <span>For authorized investigative use</span>
        </div>
      </footer>
    </div>
  );
}

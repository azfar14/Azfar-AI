"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  LayoutDashboard,
  Lock,
  LogOut,
  Sparkles,
  User,
  Wand2,
  Zap,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function HomePage() {
  const navItems = ["Features", "Examples", "Pricing", "FAQ"];
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    setUserEmail(user?.email || null);
    setLoadingUser(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserEmail(null);
  };

  return (
    <main className="app-gradient fade-in min-h-screen overflow-hidden text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="soft-press flex items-center gap-3 transition hover:opacity-90"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-950 shadow-xl">
            <Sparkles className="h-6 w-6" />
          </div>

          <div>
            <p className="text-lg font-black tracking-tight">SiteFlow AI</p>
            <p className="text-xs text-slate-400">AI Website Generator</p>
          </div>
        </Link>

        <div className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
          {navItems.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="group relative transition-all duration-300 hover:text-white"
            >
              {item}
              <span className="absolute -bottom-2 left-0 h-[2px] w-0 rounded-full bg-blue-400 transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {!loadingUser && userEmail ? (
            <>
              <Link href="/dashboard">
                <Button
                  variant="outline"
                  className="soft-press hidden rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10 md:inline-flex"
                >
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </Button>
              </Link>

              <Link href="/generator">
                <Button className="soft-press rounded-xl bg-blue-500 text-white hover:bg-blue-600">
                  Generator
                </Button>
              </Link>

              <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 lg:flex">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-950">
                  <User className="h-4 w-4" />
                </div>
                <span className="max-w-[160px] truncate">{userEmail}</span>
              </div>

              <Button
                onClick={handleLogout}
                variant="outline"
                className="soft-press rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button
                  variant="outline"
                  className="soft-press hidden rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10 md:inline-flex"
                >
                  Login
                </Button>
              </Link>

              <Link href="/login">
                <Button className="soft-press rounded-xl bg-white text-slate-950 hover:bg-slate-200">
                  Start Free
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 pt-6 pb-16 lg:grid-cols-[1fr_0.9fr]">
        <div className="slide-up mt-2">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-slate-200 backdrop-blur-xl">
            <Sparkles className="h-4 w-4 text-blue-300" />
            Generate full websites with AI in minutes
          </div>

          <h1 className="max-w-4xl text-5xl font-black leading-[1.05] tracking-tight md:text-7xl">
            Build, preview, save, and download AI generated websites.
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-300">
            SiteFlow AI helps users create polished, functional websites with
            live preview, saved projects, downloadable ZIP files, and a free
            generation limit built for SaaS monetization.
          </p>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row">
            <Link href={userEmail ? "/generator" : "/login"}>
              <Button
                size="lg"
                className="soft-press rounded-xl bg-blue-500 px-7 text-white hover:bg-blue-600"
              >
                {userEmail ? "Open Generator" : "Start Free"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>

            <Link href={userEmail ? "/dashboard" : "/login"}>
              <Button
                size="lg"
                variant="outline"
                className="soft-press rounded-xl border-white/20 bg-white/5 px-7 text-white hover:bg-white/10"
              >
                {userEmail ? "View Dashboard" : "Login"}
              </Button>
            </Link>
          </div>

          <div className="mt-7 grid max-w-2xl gap-3 text-sm text-slate-300 sm:grid-cols-3">
            {["5 free tries", "Live preview", "Download ZIP"].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="slide-up glass-card premium-hover rounded-[2rem] p-4">
          <div className="rounded-[1.5rem] bg-slate-950/80 p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold">AI Generator Workspace</p>
                <p className="text-xs text-slate-400">
                  Choose website type and generate
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300">
                Live
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {["SaaS", "Portfolio", "Restaurant", "School"].map((type) => (
                <div
                  key={type}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200"
                >
                  {type}
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
                Prompt
              </p>
              <p className="text-sm leading-6 text-slate-400">
                Create a premium AI SaaS website with home, pricing, projects,
                testimonials, FAQ, and contact sections.
              </p>
            </div>

            <div className="mt-4 rounded-2xl bg-white p-4 text-slate-950">
              <div className="mb-4 h-36 rounded-2xl bg-gradient-to-br from-blue-500 via-violet-500 to-cyan-400" />
              <div className="mb-3 h-4 w-3/4 rounded-full bg-slate-300" />
              <div className="mb-5 h-4 w-1/2 rounded-full bg-slate-200" />
              <div className="grid grid-cols-3 gap-3">
                <div className="h-20 rounded-xl bg-slate-200" />
                <div className="h-20 rounded-xl bg-slate-200" />
                <div className="h-20 rounded-xl bg-slate-200" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-blue-300">
            Features
          </p>
          <h2 className="text-4xl font-black tracking-tight md:text-5xl">
            Everything needed for a real AI website generator.
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Wand2,
              title: "AI website generation",
              text: "Generate modern websites from a simple business brief.",
            },
            {
              icon: Eye,
              title: "Live preview",
              text: "Preview generated pages instantly inside the app.",
            },
            {
              icon: Download,
              title: "Download ZIP",
              text: "Export clean website files users can open or host.",
            },
            {
              icon: LayoutDashboard,
              title: "Saved dashboard",
              text: "Logged in users can save and manage generated websites.",
            },
            {
              icon: Lock,
              title: "5 free tries",
              text: "Built in free usage limit before upgrade.",
            },
            {
              icon: Zap,
              title: "SaaS ready",
              text: "Designed for auth, dashboard, limits, and payments.",
            },
          ].map((feature) => {
            const Icon = feature.icon;

            return (
              <Card
                key={feature.title}
                className="glass-card premium-hover border-white/10 bg-white/5 text-white"
              >
                <CardContent className="p-6">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold">{feature.title}</h3>
                  <p className="mt-3 leading-7 text-slate-400">
                    {feature.text}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section id="examples" className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-violet-300">
              Examples
            </p>
            <h2 className="text-4xl font-black tracking-tight md:text-5xl">
              Random polished websites every time.
            </h2>
          </div>

          <Link href={userEmail ? "/generator" : "/login"}>
            <Button
              variant="outline"
              className="soft-press w-fit rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              Try Generator
            </Button>
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-4">
          {[
            "AI SaaS Dashboard",
            "Marketing Agency",
            "Premium Portfolio",
            "Restaurant Website",
          ].map((example, index) => (
            <div
              key={example}
              className="glass-card premium-hover rounded-3xl p-4"
            >
              <div
                className={`mb-4 h-44 rounded-2xl bg-gradient-to-br ${
                  index % 2 === 0
                    ? "from-blue-500 to-cyan-400"
                    : "from-violet-500 to-fuchsia-500"
                }`}
              />
              <h3 className="text-lg font-bold">{example}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Generated with responsive sections, modern UI, CTAs, pricing,
                and contact areas.
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-6 py-16">
        <div className="glass-card premium-hover rounded-[2rem] p-8 md:p-10">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-emerald-300">
                Pricing
              </p>
              <h2 className="text-4xl font-black tracking-tight md:text-5xl">
                Start free. Upgrade when ready.
              </h2>
              <p className="mt-5 leading-8 text-slate-400">
                Give every user 5 free website generations. After that, unlock
                continued generation with a simple monthly plan.
              </p>
            </div>

            <div className="rounded-3xl bg-white p-6 text-slate-950">
              <p className="text-sm font-semibold text-slate-500">Starter</p>
              <p className="mt-2 text-5xl font-black">
                $5<span className="text-base font-semibold">/mo</span>
              </p>

              <div className="mt-5 space-y-3 text-sm">
                {[
                  "More website generations",
                  "Save generated websites",
                  "Download ZIP files",
                  "Access dashboard",
                ].map((item) => (
                  <p key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    {item}
                  </p>
                ))}
              </div>

              <Link href={userEmail ? "/generator" : "/login"}>
                <Button className="soft-press mt-6 w-full rounded-xl bg-slate-950 text-white hover:bg-slate-800">
                  {userEmail ? "Open Generator" : "Start Free"}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-4xl px-6 py-16">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-blue-300">
            FAQ
          </p>
          <h2 className="text-4xl font-black tracking-tight md:text-5xl">
            Built like a real product.
          </h2>
        </div>

        <div className="space-y-4">
          {[
            [
              "Can users generate without logging in?",
              "The recommended flow is Start Free, login or signup, then generate so usage and saved projects are tracked properly.",
            ],
            [
              "Can users download websites?",
              "Yes. Generated websites can be downloaded as ZIP files.",
            ],
            [
              "Can users save projects?",
              "Yes. Logged in users can save projects and reopen them from the dashboard.",
            ],
            [
              "What happens after 5 free tries?",
              "Users are redirected to the upgrade page before PayPal subscription is connected.",
            ],
          ].map(([q, a]) => (
            <div key={q} className="glass-card premium-hover rounded-3xl p-6">
              <h3 className="text-lg font-bold">{q}</h3>
              <p className="mt-2 leading-7 text-slate-400">{a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="rounded-[2rem] bg-white p-10 text-center text-slate-950 md:p-16">
          <h2 className="mx-auto max-w-3xl text-4xl font-black tracking-tight md:text-6xl">
            Turn one prompt into a working website.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-600">
            Generate, preview, save, and download full websites from a simple AI
            workflow.
          </p>

          <Link href={userEmail ? "/generator" : "/login"}>
            <Button
              size="lg"
              className="soft-press mt-8 rounded-xl bg-blue-500 px-8 text-white hover:bg-blue-600"
            >
              {userEmail ? "Open Generator" : "Start Building Free"}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
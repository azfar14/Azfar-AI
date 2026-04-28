"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  Plus,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";

type AppHeaderProps = {
  subtitle?: string;
  showGenerator?: boolean;
  showDashboard?: boolean;
};

export default function AppHeader({
  subtitle = "AI website generator",
  showGenerator = true,
  showDashboard = true,
}: AppHeaderProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <nav className="mb-8 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl md:flex-row md:items-center md:justify-between">
      <Link
        href="/"
        className="soft-press flex items-center gap-3 transition hover:opacity-90"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-950">
          <Sparkles className="h-6 w-6" />
        </div>

        <div>
          <p className="text-lg font-black tracking-tight">SiteFlow AI</p>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </Link>

      <div className="flex flex-wrap gap-3">
        {showGenerator && (
          <Button
            onClick={() => router.push("/generator")}
            className="soft-press rounded-xl bg-blue-500 hover:bg-blue-600"
          >
            <Wand2 className="mr-2 h-4 w-4" />
            Generator
          </Button>
        )}

        {showDashboard && (
          <Button
            onClick={() => router.push("/dashboard")}
            className="soft-press rounded-xl bg-white text-slate-950 hover:bg-slate-200"
          >
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Dashboard
          </Button>
        )}

        <Button
          onClick={handleLogout}
          variant="outline"
          className="soft-press rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </nav>
  );
}
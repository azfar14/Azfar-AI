"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();

  const [checkingUser, setCheckingUser] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    redirectIfLoggedIn();
  }, []);

  const redirectIfLoggedIn = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      router.push("/generator");
      return;
    }

    setCheckingUser(false);
  };

  const handleAuth = async () => {
    setLoading(true);
    setMessage("");

    if (!email || !password) {
      setMessage("Please enter email and password.");
      setLoading(false);
      return;
    }

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          email: data.user.email,
          free_generations_used: 0,
          subscription_status: "free",
        });
      }

      router.push("/generator");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    router.push("/generator");
  };

  if (checkingUser) {
    return (
      <main className="app-gradient flex min-h-screen items-center justify-center p-6 text-white">
        <p className="text-slate-300">Checking session...</p>
      </main>
    );
  }

  return (
    <main className="app-gradient fade-in flex min-h-screen items-center justify-center p-6 text-white">
      <div className="slide-up w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-950 shadow-xl">
            <Sparkles className="h-7 w-7" />
          </div>

          <h1 className="text-4xl font-black tracking-tight">SiteFlow AI</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Generate premium websites, preview them live, save projects, and
            download clean files.
          </p>
        </div>

        <Card className="glass-card premium-hover border-white/10 bg-white/5 text-white">
          <CardContent className="space-y-5 p-7">
            <div>
              <h2 className="text-2xl font-bold">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {mode === "login"
                  ? "Login to continue building websites."
                  : "Start with 5 free AI website generations."}
              </p>
            </div>

            <Input
              className="input-glow h-12 rounded-xl border-white/10 bg-white text-slate-950"
              placeholder="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              className="input-glow h-12 rounded-xl border-white/10 bg-white text-slate-950"
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {message && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
                {message}
              </div>
            )}

            <Button
              onClick={handleAuth}
              disabled={loading}
              className="soft-press h-12 w-full rounded-xl bg-blue-500 font-semibold text-white hover:bg-blue-600"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Login"
                : "Create Account"}
            </Button>

            <button
              onClick={() => {
                setMessage("");
                setMode(mode === "login" ? "signup" : "login");
              }}
              className="soft-press w-full rounded-xl py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              {mode === "login"
                ? "New here? Create a free account"
                : "Already have an account? Login"}
            </button>

            <button
              onClick={() => router.push("/")}
              className="w-full text-xs text-slate-500 hover:text-slate-300"
            >
              Back to homepage
            </button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
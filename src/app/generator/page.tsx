"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Save, Sparkles, Wand2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { downloadWebsiteZip, type GeneratedSite } from "@/lib/downloadWebsiteZip";
import AppHeader from "@/components/AppHeader";
import PreviewFrame from "@/components/PreviewFrame";
import ToastMessage from "@/components/ToastMessage";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type FormData = {
  websiteType: string;
  businessName: string;
  industry: string;
  style: string;
  pages: string;
  features: string;
  tone: string;
  extra: string;
};

export default function GeneratorPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormData>({
    websiteType: "",
    businessName: "",
    industry: "",
    style: "",
    pages: "",
    features: "",
    tone: "",
    extra: "",
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<GeneratedSite | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info">(
    "info"
  );
  const [freeUsed, setFreeUsed] = useState(0);
  const [subscriptionStatus, setSubscriptionStatus] = useState("free");
  const [activePageIndex, setActivePageIndex] = useState(0);

  useEffect(() => {
    loadUsage();
  }, []);

  const showToast = (
    message: string,
    type: "success" | "error" | "info" = "info"
  ) => {
    setToast(message);
    setToastType(type);
    setTimeout(() => setToast(""), 3000);
  };

  const loadUsage = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data } = await supabase
      .from("profiles")
      .select("free_generations_used, subscription_status")
      .eq("id", user.id)
      .maybeSingle();

    if (data) {
      setFreeUsed(data.free_generations_used || 0);
      setSubscriptionStatus(data.subscription_status || "free");
    }
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleGenerate = async () => {
    setError("");
    setResult(null);

    if (!form.websiteType || !form.businessName) {
      setError("Please select website type and enter business name.");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    let { data: profile } = await supabase
      .from("profiles")
      .select("free_generations_used, subscription_status")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile) {
      const { error: createProfileError } = await supabase
        .from("profiles")
        .insert({
          id: user.id,
          email: user.email,
          free_generations_used: 0,
          subscription_status: "free",
        });

      if (createProfileError) {
        setError(createProfileError.message);
        return;
      }

      profile = {
        free_generations_used: 0,
        subscription_status: "free",
      };

      await loadUsage();
    }

    if (
      profile.subscription_status !== "active" &&
      profile.free_generations_used >= 5
    ) {
      router.push("/upgrade");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data: GeneratedSite & { error?: string } = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || "Website generation failed.");
        return;
      }

      setResult(data);
      setActivePageIndex(0);
      showToast("Website generated successfully.", "success");

      if (profile.subscription_status !== "active") {
        await supabase
          .from("profiles")
          .update({
            free_generations_used: profile.free_generations_used + 1,
          })
          .eq("id", user.id);

        await loadUsage();
      }
    } catch (err) {
      console.error(err);
      setError("Failed to generate website.");
      showToast("Website generation failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProject = async () => {
    setError("");

    if (!result?.pages?.length) {
      setError("Generate a website before saving.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { error: insertError } = await supabase.from("projects").insert({
        user_id: user.id,
        project_name: result.projectName || form.businessName,
        website_type: form.websiteType,
        generated_site: result,
      });

      if (insertError) {
        setError(insertError.message);
        showToast("Save failed.", "error");
        return;
      }

      showToast("Project saved successfully.", "success");
    } catch (err) {
      console.error(err);
      setError("Failed to save project.");
      showToast("Save failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async () => {
    try {
      if (!result?.pages?.length) {
        setError("Generate a website before downloading.");
        return;
      }

      await downloadWebsiteZip(result);
      showToast("ZIP downloaded.", "success");
    } catch {
      showToast("Download failed.", "error");
    }
  };

  return (
    <main className="app-gradient fade-in min-h-screen overflow-hidden p-6 text-white">
      <ToastMessage message={toast} type={toastType} />

      <div className="mx-auto max-w-7xl">
        <AppHeader
          subtitle="AI website generator workspace"
          showGenerator={false}
          showDashboard={true}
        />

        <section className="slide-up mb-8 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-200">
              <Wand2 className="h-4 w-4" />
              Generate, preview, save, and export
            </div>

            <h1 className="max-w-4xl text-4xl font-black tracking-tight md:text-6xl">
              Create a complete website from one smart brief.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
              Fill in the details, generate a polished website, preview it live,
              save it to your dashboard, or download the full ZIP package.
            </p>
          </div>

          <div className="glass-card premium-hover rounded-3xl p-5">
            <p className="text-sm text-slate-400">Current plan</p>

            {subscriptionStatus === "active" ? (
              <h2 className="mt-2 text-2xl font-black text-emerald-300">
                Active Subscription
              </h2>
            ) : (
              <>
                <h2 className="mt-2 text-2xl font-black">
                  {freeUsed} / 5 free generations used
                </h2>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${Math.min((freeUsed / 5) * 100, 100)}%` }}
                  />
                </div>
              </>
            )}

            {subscriptionStatus !== "active" && freeUsed >= 5 && (
              <Button
                onClick={() => router.push("/upgrade")}
                className="soft-press mt-5 w-full rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300"
              >
                Upgrade for $5/month
              </Button>
            )}
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        <div className="slide-up grid gap-6 lg:grid-cols-[460px_1fr]">
          <Card className="glass-card premium-hover overflow-hidden border-white/10 bg-white/5 text-white">
            <CardContent className="space-y-5 p-6">
              <div>
                <h2 className="text-2xl font-bold">Website brief</h2>
                <p className="mt-1 text-sm text-slate-400">
                  The better the brief, the better the website.
                </p>
              </div>

              <Select
                value={form.websiteType}
                onValueChange={(value) => handleChange("websiteType", value)}
              >
                <SelectTrigger className="input-glow h-12 rounded-xl border-white/10 bg-white text-slate-950">
                  <SelectValue placeholder="Website Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="saas">SaaS</SelectItem>
                  <SelectItem value="agency">Agency</SelectItem>
                  <SelectItem value="portfolio">Portfolio</SelectItem>
                  <SelectItem value="ecommerce">Ecommerce</SelectItem>
                  <SelectItem value="restaurant">Restaurant</SelectItem>
                  <SelectItem value="clinic">Clinic</SelectItem>
                  <SelectItem value="school">School</SelectItem>
                  <SelectItem value="real-estate">Real Estate</SelectItem>
                  <SelectItem value="landing-page">Landing Page</SelectItem>
                  <SelectItem value="custom">Custom Website</SelectItem>
                </SelectContent>
              </Select>

              <Input
                className="input-glow h-12 rounded-xl border-white/10 bg-white text-slate-950"
                placeholder="Business Name"
                value={form.businessName}
                onChange={(e) => handleChange("businessName", e.target.value)}
              />

              <Input
                className="input-glow h-12 rounded-xl border-white/10 bg-white text-slate-950"
                placeholder="Industry"
                value={form.industry}
                onChange={(e) => handleChange("industry", e.target.value)}
              />

              <Input
                className="input-glow h-12 rounded-xl border-white/10 bg-white text-slate-950"
                placeholder="Style example: modern dark, luxury, minimal"
                value={form.style}
                onChange={(e) => handleChange("style", e.target.value)}
              />

              <Textarea
                className="input-glow min-h-24 rounded-xl border-white/10 bg-white text-slate-950"
                placeholder="Pages example: about, integrations, blog"
                value={form.pages}
                onChange={(e) => handleChange("pages", e.target.value)}
              />

              <Textarea
                className="input-glow min-h-24 rounded-xl border-white/10 bg-white text-slate-950"
                placeholder="Features example: booking form, gallery, testimonials"
                value={form.features}
                onChange={(e) => handleChange("features", e.target.value)}
              />

              <Textarea
                className="input-glow min-h-20 rounded-xl border-white/10 bg-white text-slate-950"
                placeholder="Tone example: professional, friendly, premium"
                value={form.tone}
                onChange={(e) => handleChange("tone", e.target.value)}
              />

              <Textarea
                className="input-glow min-h-24 rounded-xl border-white/10 bg-white text-slate-950"
                placeholder="Extra Instructions"
                value={form.extra}
                onChange={(e) => handleChange("extra", e.target.value)}
              />

              <Button
                onClick={handleGenerate}
                disabled={
                  loading || (subscriptionStatus !== "active" && freeUsed >= 5)
                }
                className="soft-press h-12 w-full rounded-xl bg-blue-500 font-semibold hover:bg-blue-600"
              >
                <Wand2 className="mr-2 h-4 w-4" />
                {loading ? "Generating Website..." : "Generate Website"}
              </Button>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={handleDownload}
                  disabled={!result?.pages?.length}
                  variant="outline"
                  className="soft-press h-11 rounded-xl border-white/20 bg-white text-slate-950 hover:bg-slate-200"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>

                <Button
                  onClick={handleSaveProject}
                  disabled={!result?.pages?.length || saving}
                  className="soft-press h-11 rounded-xl bg-emerald-500 hover:bg-emerald-600"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card premium-hover overflow-hidden border-white/10 bg-white/5 text-white">
            <CardContent className="p-5">
              <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Live Preview</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Your generated website appears here.
                  </p>
                </div>

                {result?.projectName && (
                  <div className="rounded-full bg-white/10 px-4 py-2 text-sm text-slate-300">
                    {result.projectName}
                  </div>
                )}
              </div>

              {result?.pages?.length ? (
                <div className="mb-4 flex flex-wrap gap-2">
                  {result.pages.map((page, index) => (
                    <Button
                      key={page.slug}
                      onClick={() => setActivePageIndex(index)}
                      variant={activePageIndex === index ? "default" : "outline"}
                      className={
                        activePageIndex === index
                          ? "soft-press rounded-xl bg-blue-500 hover:bg-blue-600"
                          : "soft-press rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10"
                      }
                    >
                      {page.name}
                    </Button>
                  ))}
                </div>
              ) : null}

              {loading && (
                <div className="relative flex h-[760px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80 text-slate-300">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.18),transparent_35%)]" />
                  <div className="absolute h-64 w-64 animate-pulse rounded-full bg-blue-500/10 blur-3xl" />

                  <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl">
                    <div className="absolute h-20 w-20 animate-spin rounded-3xl border border-blue-400/40 border-t-blue-300" />
                    <Sparkles className="h-8 w-8 text-blue-200" />
                  </div>

                  <p className="relative text-xl font-bold text-white">
                    Designing your website
                  </p>
                  <p className="relative mt-2 max-w-md text-center text-sm leading-6 text-slate-400">
                    Creating layout, pages, responsive sections, conversion
                    copy, premium styling, and downloadable files.
                  </p>
                </div>
              )}

              {!loading && result?.pages?.length && (
                <PreviewFrame
                  site={result}
                  activePageIndex={activePageIndex}
                  onNavigate={setActivePageIndex}
                />
              )}

              {!loading && !result && (
                <div className="flex h-[760px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-950/70 text-center text-slate-400">
                  <Sparkles className="mb-4 h-10 w-10 text-slate-500" />
                  <p className="text-lg font-semibold text-slate-300">
                    No website generated yet
                  </p>
                  <p className="mt-2 max-w-md text-sm leading-6">
                    Complete the brief on the left and click Generate Website.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
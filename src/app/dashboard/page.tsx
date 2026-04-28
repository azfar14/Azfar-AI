"use client";

import { useEffect, useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { downloadWebsiteZip, type GeneratedSite } from "@/lib/downloadWebsiteZip";
import AppHeader from "@/components/AppHeader";
import PreviewFrame from "@/components/PreviewFrame";
import ToastMessage from "@/components/ToastMessage";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Project = {
  id: string;
  user_id: string;
  project_name: string;
  website_type: string;
  generated_site: GeneratedSite;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info">(
    "info"
  );

  useEffect(() => {
    fetchProjects();
  }, []);

  const showToast = (
    message: string,
    type: "success" | "error" | "info" = "info"
  ) => {
    setToast(message);
    setToastType(type);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchProjects = async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      showToast(error.message, "error");
    } else {
      setProjects(data || []);
      if (data && data.length > 0) {
        setSelectedProject(data[0]);
        setActivePageIndex(0);
      }
    }

    setLoading(false);
  };

  const deleteProject = async (id: string) => {
    const confirmDelete = confirm("Delete this saved project?");
    if (!confirmDelete) return;

    const { error } = await supabase.from("projects").delete().eq("id", id);

    if (error) {
      showToast(error.message, "error");
      return;
    }

    const updated = projects.filter((project) => project.id !== id);
    setProjects(updated);
    setSelectedProject(updated[0] || null);
    setActivePageIndex(0);
    showToast("Project deleted.", "success");
  };

  const downloadProject = async (project: Project) => {
    try {
      await downloadWebsiteZip(project.generated_site);
      showToast("ZIP downloaded.", "success");
    } catch {
      showToast("Download failed.", "error");
    }
  };

  return (
    <main className="app-gradient fade-in min-h-screen p-6 text-white">
      <ToastMessage message={toast} type={toastType} />

      <div className="mx-auto max-w-7xl">
        <AppHeader
          subtitle="Saved website dashboard"
          showGenerator={true}
          showDashboard={false}
        />

        <section className="slide-up mb-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-200">
            {projects.length} saved project{projects.length === 1 ? "" : "s"}
          </div>

          <h1 className="text-4xl font-black tracking-tight md:text-6xl">
            Saved Projects
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            Preview, download, and manage every website you created with
            SiteFlow AI.
          </p>
        </section>

        {loading && (
          <div className="glass-card rounded-3xl p-8 text-slate-300">
            Loading saved projects...
          </div>
        )}

        {!loading && projects.length === 0 && (
          <div className="glass-card premium-hover slide-up rounded-3xl p-12 text-center">
            <h2 className="text-3xl font-black">No saved projects yet</h2>
            <p className="mt-3 text-slate-400">
              Generate your first website and save it here.
            </p>
            <Button
              onClick={() => router.push("/generator")}
              className="soft-press mt-6 rounded-xl bg-blue-500 hover:bg-blue-600"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Website
            </Button>
          </div>
        )}

        {!loading && projects.length > 0 && (
          <div className="slide-up grid gap-6 lg:grid-cols-[420px_1fr]">
            <div className="space-y-4">
              {projects.map((project) => (
                <Card
                  key={project.id}
                  className={`glass-card premium-hover cursor-pointer overflow-hidden border-white/10 text-white ${
                    selectedProject?.id === project.id
                      ? "bg-blue-500/20 ring-1 ring-blue-400"
                      : "bg-white/5"
                  }`}
                  onClick={() => {
                    setSelectedProject(project);
                    setActivePageIndex(0);
                  }}
                >
                  <CardContent className="space-y-4 p-5">
                    <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                      <div className="mb-3 h-24 rounded-xl bg-gradient-to-br from-blue-500/40 via-violet-500/30 to-cyan-400/30" />
                      <div className="h-2 w-3/4 rounded-full bg-white/20" />
                      <div className="mt-2 h-2 w-1/2 rounded-full bg-white/10" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold">
                        {project.project_name || "Untitled Website"}
                      </h2>
                      <p className="text-sm capitalize text-slate-400">
                        {project.website_type || "custom website"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(project.created_at).toLocaleString()}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProject(project);
                          setActivePageIndex(0);
                        }}
                        className="soft-press rounded-xl bg-blue-500 hover:bg-blue-600"
                      >
                        Preview
                      </Button>

                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadProject(project);
                        }}
                        variant="outline"
                        className="soft-press rounded-xl border-white/20 bg-white text-slate-950 hover:bg-slate-200"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>

                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProject(project.id);
                        }}
                        variant="outline"
                        className="soft-press col-span-2 rounded-xl border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Project
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="glass-card premium-hover border-white/10 bg-white/5 text-white">
              <CardContent className="p-5">
                <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Project Preview</h2>
                    <p className="text-sm text-slate-400">
                      {selectedProject
                        ? selectedProject.project_name
                        : "Select a project"}
                    </p>
                  </div>

                  {selectedProject && (
                    <Button
                      onClick={() => downloadProject(selectedProject)}
                      className="soft-press rounded-xl bg-emerald-500 hover:bg-emerald-600"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download ZIP
                    </Button>
                  )}
                </div>

                {selectedProject?.generated_site?.pages?.length ? (
                  <>
                    <div className="mb-4 flex flex-wrap gap-2">
                      {selectedProject.generated_site.pages.map(
                        (page, index) => (
                          <Button
                            key={page.slug}
                            onClick={() => setActivePageIndex(index)}
                            variant={
                              activePageIndex === index ? "default" : "outline"
                            }
                            className={
                              activePageIndex === index
                                ? "soft-press rounded-xl bg-blue-500 hover:bg-blue-600"
                                : "soft-press rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10"
                            }
                          >
                            {page.name}
                          </Button>
                        )
                      )}
                    </div>

                    <PreviewFrame
                      site={selectedProject.generated_site}
                      activePageIndex={activePageIndex}
                      onNavigate={setActivePageIndex}
                      height="720px"
                    />
                  </>
                ) : (
                  <div className="flex h-[720px] items-center justify-center rounded-2xl border border-white/10 bg-slate-950/70 text-slate-400">
                    Select a project to preview
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
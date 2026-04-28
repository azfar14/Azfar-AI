"use client";

import { useEffect } from "react";
import type { GeneratedPage, GeneratedSite } from "@/lib/downloadWebsiteZip";

type PreviewFrameProps = {
  site: GeneratedSite | null;
  activePageIndex: number;
  onNavigate: (index: number) => void;
  height?: string;
};

export default function PreviewFrame({
  site,
  activePageIndex,
  onNavigate,
  height = "760px",
}: PreviewFrameProps) {
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "NAVIGATE_PAGE") {
        const index = site?.pages?.findIndex(
          (page: GeneratedPage) => page.slug === event.data.slug
        );

        if (index !== undefined && index >= 0) {
          onNavigate(index);
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [site, onNavigate]);

  const getPreviewHtml = () => {
    if (!site?.pages?.length) return "";

    const page = site.pages[activePageIndex];

    const baseCss = `
      * { box-sizing: border-box; }
      html { scroll-behavior: smooth; }
      body {
        margin: 0;
        font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: #020617;
        color: white;
        overflow-x: hidden;
      }
      a { color: inherit; }
      button, a, .btn {
        outline: none !important;
        -webkit-tap-highlight-color: transparent;
      }
      button:focus, button:active, a:focus, a:active {
        outline: none !important;
        box-shadow: none !important;
      }
      .preview-page-transition {
        animation: previewFadeSlide 0.42s ease both;
      }
      @keyframes previewFadeSlide {
        from {
          opacity: 0;
          transform: translateY(12px) scale(0.995);
          filter: blur(4px);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
          filter: blur(0);
        }
      }
      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding-left: 24px;
        padding-right: 24px;
      }
      section { padding: 80px 0; }
      button, .btn, a.button { transition: all 0.25s ease; }
      button:hover, .btn:hover, a.button:hover {
        transform: translateY(-2px);
      }
      @media (max-width: 768px) {
        section { padding: 56px 0; }
      }
    `;

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>
            ${baseCss}
            ${site.globalCss || ""}
            ${page.css || ""}
          </style>
        </head>
        <body>
          <main class="preview-page-transition">
            ${page.html || ""}
          </main>

          <script>
            document.addEventListener("click", function(e) {
              const link = e.target.closest("a, button");
              if (!link) return;

              link.style.outline = "none";
              link.style.boxShadow = "none";

              const href = link.getAttribute("href");

              if (href && href.endsWith(".html")) {
                e.preventDefault();

                const root = document.querySelector(".preview-page-transition");
                if (root) {
                  root.style.opacity = "0";
                  root.style.transform = "translateY(8px) scale(0.997)";
                  root.style.filter = "blur(3px)";
                }

                setTimeout(function() {
                  window.parent.postMessage({
                    type: "NAVIGATE_PAGE",
                    slug: href
                  }, "*");
                }, 160);

                return;
              }

              if (href && href.startsWith("#")) {
                e.preventDefault();
                const section = document.querySelector(href);
                if (section) {
                  section.scrollIntoView({ behavior: "smooth" });
                }
              }
            });

            ${page.js || ""}
          </script>
        </body>
      </html>
    `;
  };

  return (
    <iframe
      title="Website Preview"
      className="block w-full rounded-2xl border-none bg-white shadow-2xl outline-none"
      style={{ height }}
      srcDoc={getPreviewHtml()}
      sandbox="allow-scripts"
    />
  );
}
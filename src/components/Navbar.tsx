"use client";

import { useEffect, useState } from "react";
import { ArrowDownToLine, Calendar, FileText, Menu, X } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { clearHoverFocus, triggerHoverFocus } from "@/lib/particleBridge";
import { BrandLogo } from "@/components/BrandLogo";
import { trackCtaClick, trackCvDownload } from "@/lib/analytics";

const NAV_LINKS = [
  { id: "projects", label: "Projects" },
  { id: "summary", label: "Summary" },
  { id: "experience", label: "Experience" },
  { id: "how-i-work", label: "How I Work" },
  { id: "technologies", label: "Technologies" },
  { id: "contact", label: "Contact" },
];

export function Navbar({ activeId }: { activeId?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const jumpTo = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("portfolio:navigate", { detail: { id } }));
  };

  const openBrief = (source: string) => {
    trackCtaClick(source, "open_technical_brief");
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("portfolio:open-brief"));
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[90] border-b border-[#d18452]/14 bg-[#0b0a09]/94">
      <div className="site-container flex h-14 items-center justify-between sm:h-16">
        <a
          href="#top"
          onClick={(e) => jumpTo(e, "top")}
          className="group inline-flex shrink-0 items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#f3efe9] transition-colors hover:text-white focus:outline-none"
          onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.55)}
          onPointerLeave={clearHoverFocus}
        >
          <BrandLogo className="h-[22px] w-[22px] shrink-0 transition-transform duration-300 ease-out group-hover:scale-105" />
          <span>{PROFILE.name}</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-5 xl:gap-7 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => jumpTo(e, link.id)}
                className={`action-link whitespace-nowrap py-1 text-sm transition-colors duration-150 focus:outline-none ${
                  isActive
                    ? "font-medium text-[#f3efe9]"
                    : "text-[#9b9186] hover:text-[#f3efe9]"
                }`}
                onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.45)}
                onPointerLeave={clearHoverFocus}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <a
            href={PROFILE.cvPath}
            download="Nikola_Cehic_CV.pdf"
            onClick={() => trackCvDownload("navbar")}
            className="action-link hidden whitespace-nowrap items-center gap-1.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#e8d9c8] hover:text-white focus:outline-none lg:inline-flex"
            onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.72)}
            onPointerLeave={clearHoverFocus}
          >
            <span>Resume PDF</span>
            <ArrowDownToLine className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => openBrief("navbar")}
            className="action-link hidden whitespace-nowrap items-center gap-1.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#c5bbb0] hover:text-white focus:outline-none xl:inline-flex"
            onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.75)}
            onPointerLeave={clearHoverFocus}
          >
            <FileText className="h-3 w-3 text-[#d18452]" aria-hidden="true" />
            <span>Brief</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              trackCtaClick("navbar", "book_call");
              setMenuOpen(false);
              e.preventDefault();
              window.dispatchEvent(
                new CustomEvent("portfolio:navigate", {
                  detail: { id: "contact" },
                })
              );
            }}
            className="btn-press group inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border border-[#e8a87c]/55 bg-[#d18452]/18 px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.11em] text-[#f3efe9] hover:bg-[#d18452] hover:text-[#0b0a09] focus:outline-none sm:px-3.5"
            onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.85)}
            onPointerLeave={clearHoverFocus}
          >
            <Calendar className="h-3 w-3 text-[#e8a87c] transition-colors group-hover:text-[#0b0a09]" aria-hidden="true" />
            <span>Book 15m</span>
          </button>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center text-[#f3efe9] lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          data-mobile-nav="true"
          data-overlay-scroll="true"
          className="border-t border-[#d18452]/16 bg-[#0b0a09]/98 px-6 py-5 lg:hidden"
        >
          <div className="flex flex-col divide-y divide-[#d18452]/12">
            <button
              type="button"
              onClick={() => openBrief("mobile_menu")}
              className="flex min-h-12 items-center justify-between text-left font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c] hover:text-white"
            >
              <span className="inline-flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#d18452]" aria-hidden="true" />
                <span>1-Page Technical Brief</span>
              </span>
            </button>
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => jumpTo(e, link.id)}
                className="flex min-h-11 items-center text-base font-medium text-[#d4c8ba] hover:text-[#f3efe9]"
              >
                {link.label}
              </a>
            ))}
            <a
              href={PROFILE.cvPath}
              download="Nikola_Cehic_CV.pdf"
              onClick={() => {
                setMenuOpen(false);
                trackCvDownload("mobile_menu");
              }}
              className="flex min-h-11 items-center gap-2 text-base font-medium text-[#d4c8ba] hover:text-[#f3efe9]"
            >
              <ArrowDownToLine className="h-4 w-4 text-[#d18452]" aria-hidden="true" />
              <span>Download Resume PDF</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

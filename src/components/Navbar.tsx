"use client";

import { useState } from "react";
import { ArrowDownToLine, Calendar, Menu, X } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { clearHoverFocus, triggerHoverFocus } from "@/lib/particleBridge";
import { BrandLogo } from "@/components/BrandLogo";
import { trackCtaClick, trackCvDownload } from "@/lib/analytics";

const NAV_LINKS = [
  { id: "summary", label: "Summary" },
  { id: "experience", label: "Experience" },
  { id: "how-i-work", label: "How I Work" },
  { id: "projects", label: "Projects" },
  { id: "technologies", label: "Technologies" },
  { id: "contact", label: "Contact" },
];

export function Navbar({ activeId }: { activeId?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const jumpTo = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("portfolio:navigate", { detail: { id } }));
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[90] border-b border-[#d18452]/14 bg-[#0b0a09]/92">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6 sm:px-10 lg:px-12">
        <a
          href="#top"
          onClick={(e) => jumpTo(e, "top")}
          className="group inline-flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#f3efe9] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d18452]"
          onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.55)}
          onPointerLeave={clearHoverFocus}
        >
          <BrandLogo className="h-[22px] w-[22px] shrink-0 transition-transform duration-300 ease-out group-hover:scale-105" />
          <span>{PROFILE.name}</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => jumpTo(e, link.id)}
                className={`action-link py-1 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d18452] ${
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

        <div className="flex items-center gap-3 sm:gap-5">
          <a
            href={PROFILE.cvPath}
            download="Nikola_Cehic_CV.pdf"
            onClick={() => trackCvDownload("navbar")}
            className="action-link hidden items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.12em] text-[#e8d9c8] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d18452] sm:inline-flex"
            onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.72)}
            onPointerLeave={clearHoverFocus}
          >
            <span>Resume PDF</span>
            <ArrowDownToLine className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={(e) => {
              trackCtaClick("navbar", "book_call");
              setMenuOpen(false);
              e.preventDefault();
              window.dispatchEvent(
                new CustomEvent("portfolio:navigate", {
                  detail: { id: "contact", contactTab: "booking" },
                })
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e8a87c]/55 bg-[#d18452]/18 px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#f3efe9] transition-colors hover:bg-[#d18452] hover:text-[#0b0a09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d18452]"
            onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.85)}
            onPointerLeave={clearHoverFocus}
          >
            <Calendar className="h-3 w-3 text-[#e8a87c]" aria-hidden="true" />
            <span>Book Call</span>
          </button>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center text-[#f3efe9] lg:hidden"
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
          className="border-t border-[#d18452]/14 bg-[#0b0a09]/96 px-6 py-6 backdrop-blur-xl lg:hidden"
        >
          <div className="flex flex-col divide-y divide-[#d18452]/12">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => jumpTo(e, link.id)}
                className="flex min-h-12 items-center text-base font-medium text-[#d4c8ba] hover:text-[#f3efe9]"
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
              className="flex min-h-12 items-center gap-2 text-base font-medium text-[#d4c8ba] hover:text-[#f3efe9]"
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

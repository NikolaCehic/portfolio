"use client";

import { useState } from "react";
import { ArrowDownToLine, Menu, X } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { clearHoverFocus, triggerHoverFocus } from "@/lib/particleBridge";
import { BrandLogo } from "@/components/BrandLogo";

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
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between px-5 sm:px-10">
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

        <div className="flex items-center gap-4">
          <a
            href={PROFILE.cvPath}
            download="Nikola_Cehic_CV.pdf"
            className="action-link inline-flex items-center gap-2 py-1 font-mono text-xs uppercase tracking-[0.12em] text-[#e8d9c8] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d18452]"
            onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.72)}
            onPointerLeave={clearHoverFocus}
          >
            <span>Resume PDF</span>
            <ArrowDownToLine className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
          </a>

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
          </div>
        </nav>
      )}
    </header>
  );
}

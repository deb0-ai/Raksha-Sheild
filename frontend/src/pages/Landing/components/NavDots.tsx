/**
 * NavDots.tsx — Raksha Shield Showcase
 * Fixed right-side navigation dots showing active section.
 * Clicking any dot smooth-scrolls to that section.
 */
import React from "react";
import { motion } from "framer-motion";

interface Section {
  id: string;
  label: string;
}

interface NavDotsProps {
  sections: Section[];
  activeSection: number;
}

export default function NavDots({ sections, activeSection }: NavDotsProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="fixed right-5 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-3">
      {sections.map((section, i) => {
        const isActive = activeSection === i;
        return (
          <button
            key={section.id}
            onClick={() => scrollTo(section.id)}
            className="group flex items-center justify-end gap-2"
            title={section.label}
          >
            {/* Label tooltip on hover */}
            <span
              className={`
                text-[11px] whitespace-nowrap transition-all duration-200
                ${isActive ? "text-blue-400 opacity-100" : "text-slate-500 opacity-0 group-hover:opacity-100"}
              `}
            >
              {section.label}
            </span>

            {/* Dot */}
            <motion.div
              animate={{
                width: isActive ? 28 : 8,
                height: 8,
                backgroundColor: isActive
                  ? "#3B82F6"
                  : "rgba(148,163,184,0.35)",
                boxShadow: isActive ? "0 0 10px rgba(59,130,246,0.8)" : "none",
              }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="rounded-full"
            />
          </button>
        );
      })}
    </div>
  );
}

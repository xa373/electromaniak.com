"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollText } from "lucide-react";
import { legalDocs } from "@/data/legal";
import type { LegalDoc } from "@/data/legal";

/**
 * Liens légaux (CGV · Mentions légales · Politique de confidentialité)
 * ouverts dans un Dialog lecteur — contenu data-driven (src/data/legal.ts).
 */
export function LegalLinks({ className = "" }: { className?: string }) {
  const [doc, setDoc] = useState<LegalDoc | null>(null);

  return (
    <>
      {legalDocs.map((d) => (
        <li key={d.key}>
          <button
            type="button"
            onClick={() => setDoc(d)}
            className={`text-left text-sm text-white/60 transition-colors hover:text-neon-soft ${className}`}
          >
            {d.label}
          </button>
        </li>
      ))}

      <Dialog
        open={doc !== null}
        onOpenChange={(o) => {
          if (!o) setDoc(null);
        }}
      >
        <DialogContent
          aria-describedby={undefined}
          className="max-h-[86svh] overflow-y-auto bg-popover sm:max-w-2xl"
        >
          {doc && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2 pr-8">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-neon/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-neon-soft">
                    <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
                    Legal
                  </span>
                  <span className="text-[11px] font-medium text-foreground/50">
                    Dernière mise à jour : {doc.updated}
                  </span>
                </div>
                <DialogTitle className="text-left text-xl font-bold leading-snug text-foreground md:text-2xl">
                  {doc.title}
                </DialogTitle>
                <p className="text-sm leading-relaxed text-foreground/60">
                  {doc.intro}
                </p>
              </DialogHeader>

              <div className="space-y-5 pb-2">
                {doc.sections.map((s) => (
                  <section key={s.heading}>
                    <h3 className="mb-2 text-base font-bold text-foreground md:text-lg">
                      {s.heading}
                    </h3>
                    {s.paragraphs.map((p, j) => (
                      <p
                        key={j}
                        className="mb-2 text-sm leading-relaxed text-foreground/70 md:text-[0.95rem]"
                      >
                        {p}
                      </p>
                    ))}
                  </section>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

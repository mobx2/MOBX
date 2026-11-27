"use client";

import { useState } from "react";
import { ArrowUpIcon, ArrowUpRightIcon, CheckIcon } from "lucide-react";

import { InkPoolCanvas } from "@/components/InkPoolCanvas";
import { RollText } from "@/components/Navbar";
import { SITE_IDENTITY } from "@/data/portfolio";

export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_IDENTITY.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${SITE_IDENTITY.email}`;
    }
  };

  return (
    <footer
      id="contact"
      className="relative flex min-h-svh w-full flex-col justify-between overflow-hidden border-t border-border bg-background px-5 py-8 sm:px-10 sm:py-10"
    >
      {/* Closing interactive ink pool */}
      <InkPoolCanvas id="inkFoot" />

      {/* Top row */}
      <div className="ink-blend relative z-20 flex items-start justify-between">
        <a
          href="#top"
          className="flex flex-col text-[clamp(22px,2.3vw,32px)] leading-[1.1] font-normal tracking-[0.005em] uppercase"
        >
          <span>IBRAHEEM</span>
          <span>SHAHEEN</span>
        </a>

        <a
          href="#top"
          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase"
        >
          <RollText text="BACK TO TOP" />
          <ArrowUpIcon className="size-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Giant LET'S CONNECT! + Email / LinkedIn / GitHub */}
      <div className="mx-auto my-auto flex w-full max-w-[1440px] flex-col gap-12 py-12 pb-20 sm:pb-16">
        <h2 className="ink-blend pointer-events-none relative z-10 flex flex-col gap-1">
          <span className="block text-left text-[clamp(3.2rem,11.6vw,10.5rem)] leading-[0.88] font-light tracking-[-0.035em] uppercase">
            LET&apos;S
          </span>
          <span className="block text-right text-[clamp(3.2rem,11.6vw,10.5rem)] leading-[0.88] font-light tracking-[-0.035em] uppercase">
            CONNECT!
          </span>
        </h2>

        <div className="relative z-20 ml-auto flex w-full max-w-xl flex-col lg:mr-24">
          {/* Email Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/15 py-4">
            <div className="flex min-w-0 items-baseline gap-6">
              <span className="w-20 shrink-0 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                Email
              </span>
              <a
                href={`mailto:${SITE_IDENTITY.email}`}
                className="truncate text-sm font-normal text-foreground transition-opacity hover:opacity-75 sm:text-[15px]"
              >
                {SITE_IDENTITY.email}
              </a>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              className="inline-flex h-8 min-w-[78px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-foreground/30 px-4 font-mono text-[11px] tracking-[0.14em] text-foreground uppercase transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            >
              {copied ? (
                <>
                  <CheckIcon className="size-3.5" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <RollText text="Copy" />
              )}
            </button>
          </div>

          {/* LinkedIn Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/15 py-4">
            <div className="flex min-w-0 items-baseline gap-6">
              <span className="w-20 shrink-0 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                LinkedIn
              </span>
              <a
                href={SITE_IDENTITY.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-sm font-normal text-foreground transition-opacity hover:opacity-75 sm:text-[15px]"
              >
                linkedin.com/in/ibraheemshaheen
              </a>
            </div>
            <a
              href={SITE_IDENTITY.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 min-w-[78px] items-center justify-center gap-1 rounded-full border border-foreground/30 px-4 font-mono text-[11px] tracking-[0.14em] text-foreground uppercase transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            >
              <RollText text="Open" />
              <ArrowUpRightIcon className="size-3" aria-hidden="true" />
            </a>
          </div>

          {/* GitHub Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/15 py-4">
            <div className="flex min-w-0 items-baseline gap-6">
              <span className="w-20 shrink-0 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                GitHub
              </span>
              <a
                href={SITE_IDENTITY.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-sm font-normal text-foreground transition-opacity hover:opacity-75 sm:text-[15px]"
              >
                github.com/{SITE_IDENTITY.githubHandle}
              </a>
            </div>
            <a
              href={SITE_IDENTITY.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 min-w-[78px] items-center justify-center gap-1 rounded-full border border-foreground/30 px-4 font-mono text-[11px] tracking-[0.14em] text-foreground uppercase transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            >
              <RollText text="Open" />
              <ArrowUpRightIcon className="size-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Footer Meta */}
      <div className="ink-blend relative z-20 flex flex-col gap-2 pt-6 text-[11px] tracking-[0.12em] uppercase sm:flex-row sm:items-center sm:justify-between">
        <span>{SITE_IDENTITY.location}</span>
        <span className="normal-case tracking-normal opacity-80">
          One more stir before you go?
        </span>
        <span>© 2026 {SITE_IDENTITY.brand}</span>
      </div>
    </footer>
  );
}

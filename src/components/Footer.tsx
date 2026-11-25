import { Separator } from "@/components/ui/separator";
import { SITE_IDENTITY } from "@/data/portfolio";

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <Separator />
      <div className="flex flex-col items-start justify-between gap-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center">
        <p className="text-foreground">
          {SITE_IDENTITY.name} ·{" "}
          <span className="font-mono text-xs text-muted-foreground">
            {SITE_IDENTITY.domain}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <p>© 2026 {SITE_IDENTITY.brand}. {SITE_IDENTITY.location}.</p>
          <a
            href="#top"
            className="inline-flex min-h-11 items-center rounded-sm text-secondary-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}

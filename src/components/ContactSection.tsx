"use client";

import { useRef, useState } from "react";
import {
  AlertCircleIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  CheckIcon,
} from "lucide-react";

import { InkPoolCanvas } from "@/components/InkPoolCanvas";
import { RollText } from "@/components/Navbar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { SITE_IDENTITY } from "@/data/portfolio";

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_ACCESS_KEY = "8fa94102-2cea-460a-b92a-bdd6d673631f";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormValues {
  name: string;
  email: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

type SubmitStatus =
  | { type: "idle" }
  | { type: "success"; text: string }
  | { type: "error"; text: string };

function validateField(field: keyof FormValues, value: string): string | undefined {
  const trimmed = value.trim();
  if (field === "name" && !trimmed) return "Please enter your name.";
  if (field === "email") {
    if (!trimmed) return "Please enter your email address.";
    if (!EMAIL_PATTERN.test(trimmed)) return "Please enter a valid email address.";
  }
  if (field === "message" && trimmed.length < 10) {
    return "Please enter a message of at least 10 characters.";
  }
  return undefined;
}

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [values, setValues] = useState<FormValues>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<SubmitStatus>({ type: "idle" });

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_IDENTITY.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${SITE_IDENTITY.email}`;
    }
  };

  const handleChange = (field: keyof FormValues, val: string) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, val) }));
    }
    if (status.type !== "idle") setStatus({ type: "idle" });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};
    const nameErr = validateField("name", values.name);
    const emailErr = validateField("email", values.email);
    const msgErr = validateField("message", values.message);
    if (nameErr) nextErrors.name = nameErr;
    if (emailErr) nextErrors.email = emailErr;
    if (msgErr) nextErrors.message = msgErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      else if (nextErrors.message) messageRef.current?.focus();
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `New portfolio inquiry from ${values.name.trim()} — ${SITE_IDENTITY.domain}`,
          from_name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
      } | null;

      if (!res.ok || data?.success !== true) {
        setStatus({
          type: "error",
          text: `Could not send your message. Email ${SITE_IDENTITY.email} directly.`,
        });
        return;
      }

      setValues({ name: "", email: "", message: "" });
      setStatus({
        type: "success",
        text: "Message sent. Thank you for reaching out — I will respond shortly.",
      });
    } catch {
      setStatus({
        type: "error",
        text: `Network error. Please try again or email ${SITE_IDENTITY.email} directly.`,
      });
    } finally {
      setIsSubmitting(false);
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

      {/* Giant LET'S CONNECT! + Right-Aligned Contact Rows */}
      <div className="mx-auto my-auto flex w-full max-w-[1440px] flex-col gap-12 py-12 pb-20 sm:pb-16">
        <h2 className="ink-blend pointer-events-none relative z-10 flex flex-col gap-1">
          <span className="block text-left text-[clamp(3.2rem,11.6vw,10.5rem)] leading-[0.88] font-light tracking-[-0.035em] uppercase">
            LET&apos;S
          </span>
          <span className="block text-right text-[clamp(3.2rem,11.6vw,10.5rem)] leading-[0.88] font-light tracking-[-0.035em] uppercase">
            CONNECT!
          </span>
        </h2>

        <div className="relative z-20 ml-auto flex w-full max-w-xl flex-col border-t border-border bg-background/70 backdrop-blur-[3px] lg:mr-24">
          {/* Email Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-4">
            <div className="flex min-w-0 items-baseline gap-5">
              <span className="w-20 shrink-0 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                Email
              </span>
              <a
                href={`mailto:${SITE_IDENTITY.email}`}
                className="truncate text-sm font-medium text-foreground hover:opacity-75 sm:text-base"
              >
                {SITE_IDENTITY.email}
              </a>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-foreground/40 px-4 font-mono text-[11px] tracking-[0.14em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background"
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

          {/* Phone Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-4">
            <div className="flex min-w-0 items-baseline gap-5">
              <span className="w-20 shrink-0 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                Phone
              </span>
              <span className="font-mono text-sm text-foreground tabular-nums sm:text-base">
                {SITE_IDENTITY.phoneDisplay}
              </span>
            </div>
            <a
              href={SITE_IDENTITY.phoneHref}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-foreground/40 px-4 font-mono text-[11px] tracking-[0.14em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background"
            >
              <RollText text="Call" />
              <ArrowUpRightIcon className="size-3" aria-hidden="true" />
            </a>
          </div>

          {/* GitHub Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-4">
            <div className="flex min-w-0 items-baseline gap-5">
              <span className="w-20 shrink-0 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                GitHub
              </span>
              <span className="truncate text-sm text-foreground sm:text-base">
                github.com/{SITE_IDENTITY.githubHandle}
              </span>
            </div>
            <a
              href={SITE_IDENTITY.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-foreground/40 px-4 font-mono text-[11px] tracking-[0.14em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background"
            >
              <RollText text="Open" />
              <ArrowUpRightIcon className="size-3" aria-hidden="true" />
            </a>
          </div>

          {/* LinkedIn Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-4">
            <div className="flex min-w-0 items-baseline gap-5">
              <span className="w-20 shrink-0 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                LinkedIn
              </span>
              <span className="truncate text-sm text-foreground sm:text-base">
                linkedin.com/in/ibraheemshaheen
              </span>
            </div>
            <a
              href={SITE_IDENTITY.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-foreground/40 px-4 font-mono text-[11px] tracking-[0.14em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background"
            >
              <RollText text="Open" />
              <ArrowUpRightIcon className="size-3" aria-hidden="true" />
            </a>
          </div>

          {/* Direct Message Row (Web3Forms Modal) */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-4">
            <div className="flex min-w-0 items-baseline gap-5">
              <span className="w-20 shrink-0 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                Inquiry
              </span>
              <span className="text-sm text-secondary-foreground sm:text-base">
                Send a direct message
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-4 font-mono text-[11px] tracking-[0.14em] text-background uppercase transition-opacity hover:opacity-85"
            >
              <RollText text="Write →" />
            </button>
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

      {/* Clean Web3Forms Inquiry Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="border-border bg-card sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-light tracking-tight text-foreground uppercase">
              Send a message
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Available for front-end engineering roles, production web
              platforms, and technical collaborations.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} noValidate className="mt-2 flex flex-col gap-5">
            <FieldGroup>
              <Field data-invalid={Boolean(errors.name) || undefined}>
                <FieldLabel htmlFor="contact-name">Name</FieldLabel>
                <Input
                  ref={nameRef}
                  id="contact-name"
                  name="from_name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={values.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  aria-invalid={Boolean(errors.name) || undefined}
                  className="h-11"
                />
                {errors.name ? (
                  <FieldDescription className="text-destructive">
                    {errors.name}
                  </FieldDescription>
                ) : null}
              </Field>

              <Field data-invalid={Boolean(errors.email) || undefined}>
                <FieldLabel htmlFor="contact-email">Email</FieldLabel>
                <Input
                  ref={emailRef}
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  aria-invalid={Boolean(errors.email) || undefined}
                  className="h-11"
                />
                {errors.email ? (
                  <FieldDescription className="text-destructive">
                    {errors.email}
                  </FieldDescription>
                ) : null}
              </Field>

              <Field data-invalid={Boolean(errors.message) || undefined}>
                <FieldLabel htmlFor="contact-message">Message</FieldLabel>
                <Textarea
                  ref={messageRef}
                  id="contact-message"
                  name="message"
                  rows={4}
                  placeholder="Tell me about your project, role, or timeline..."
                  value={values.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  aria-invalid={Boolean(errors.message) || undefined}
                />
                {errors.message ? (
                  <FieldDescription className="text-destructive">
                    {errors.message}
                  </FieldDescription>
                ) : null}
              </Field>
            </FieldGroup>

            <div aria-live="polite" className="empty:hidden">
              {status.type === "success" ? (
                <Alert className="border-success/50 bg-background">
                  <CheckCircle2Icon className="text-success" />
                  <AlertTitle>Message sent</AlertTitle>
                  <AlertDescription>{status.text}</AlertDescription>
                </Alert>
              ) : null}
              {status.type === "error" ? (
                <Alert variant="destructive" className="border-destructive/50 bg-background">
                  <AlertCircleIcon />
                  <AlertTitle>Submission failed</AlertTitle>
                  <AlertDescription>{status.text}</AlertDescription>
                </Alert>
              ) : null}
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting} className="h-11 px-6">
                {isSubmitting ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    Sending...
                  </>
                ) : (
                  "Send message"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </footer>
  );
}

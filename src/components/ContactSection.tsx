"use client";

import { useRef, useState } from "react";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { SITE_IDENTITY } from "@/data/portfolio";

function GitHubMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0 text-primary"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedInMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0 text-primary"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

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
  if (field === "name") {
    if (!trimmed) return "Please enter your name.";
    return undefined;
  }
  if (field === "email") {
    if (!trimmed) return "Please enter your email address.";
    if (!EMAIL_PATTERN.test(trimmed)) {
      return "Please enter a valid email address.";
    }
    return undefined;
  }
  if (field === "message") {
    if (trimmed.length < 10) {
      return "Please enter a message of at least 10 characters.";
    }
    return undefined;
  }
  return undefined;
}

function validateAll(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const nameErr = validateField("name", values.name);
  const emailErr = validateField("email", values.email);
  const messageErr = validateField("message", values.message);
  if (nameErr) errors.name = nameErr;
  if (emailErr) errors.email = emailErr;
  if (messageErr) errors.message = messageErr;
  return errors;
}

export function ContactSection() {
  const [values, setValues] = useState<FormValues>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<SubmitStatus>({ type: "idle" });

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  function handleChange(field: keyof FormValues, nextValue: string) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      const nextErr = validateField(field, nextValue);
      setErrors((prev) => ({ ...prev, [field]: nextErr }));
    }
    if (status.type !== "idle") {
      setStatus({ type: "idle" });
    }
  }

  function handleBlur(field: keyof FormValues) {
    const err = validateField(field, values[field]);
    setErrors((prev) => ({ ...prev, [field]: err }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const nextErrors = validateAll(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextErrors.email) {
        emailInputRef.current?.focus();
      } else if (nextErrors.message) {
        messageInputRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setStatus({ type: "idle" });
    setIsSubmitting(true);

    const trimmedName = values.name.trim();
    const trimmedEmail = values.email.trim();
    const trimmedMessage = values.message.trim();

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `New portfolio inquiry from ${trimmedName} — ${SITE_IDENTITY.domain}`,
          from_name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || data?.success !== true) {
        setStatus({
          type: "error",
          text: `Could not send your message. Please try again or email ${SITE_IDENTITY.email} directly.`,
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
        text: `Network error while sending your message. Check your connection or email ${SITE_IDENTITY.email} directly.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
          <h2 className="font-serif text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.08] tracking-[-0.02em] text-foreground">
            Contact
          </h2>

          <p className="max-w-[65ch] text-base leading-[1.65] text-secondary-foreground">
            Available for front-end engineering roles, production web platforms,
            and technical collaborations.
          </p>

          <div className="flex flex-col gap-1 pt-2">
            <a
              href={`mailto:${SITE_IDENTITY.email}`}
              className="inline-flex min-h-11 items-center gap-3 rounded-md px-2 py-2 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MailIcon
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {SITE_IDENTITY.email}
              </span>
            </a>

            <a
              href={SITE_IDENTITY.phoneHref}
              className="inline-flex min-h-11 items-center gap-3 rounded-md px-2 py-2 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <PhoneIcon
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="font-mono tabular-nums">
                {SITE_IDENTITY.phoneDisplay}
              </span>
            </a>

            <div className="inline-flex min-h-11 items-center gap-3 px-2 py-2 text-sm text-secondary-foreground">
              <MapPinIcon
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{SITE_IDENTITY.location}</span>
            </div>

            <a
              href={SITE_IDENTITY.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-3 rounded-md px-2 py-2 text-sm text-secondary-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <GitHubMark />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                github.com/{SITE_IDENTITY.githubHandle}
              </span>
            </a>

            <a
              href={SITE_IDENTITY.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-3 rounded-md px-2 py-2 text-sm text-secondary-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LinkedInMark />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                linkedin.com/in/ibraheemshaheen
              </span>
            </a>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 sm:p-8"
          >
            <FieldGroup>
              <Field data-invalid={Boolean(errors.name) || undefined}>
                <FieldLabel htmlFor="contact-name">Name</FieldLabel>
                <Input
                  ref={nameInputRef}
                  id="contact-name"
                  name="from_name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={values.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  onBlur={() => handleBlur("name")}
                  aria-invalid={Boolean(errors.name) || undefined}
                  aria-describedby={
                    errors.name ? "contact-name-error" : undefined
                  }
                  className="h-11"
                />
                {errors.name ? (
                  <FieldError id="contact-name-error">{errors.name}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={Boolean(errors.email) || undefined}>
                <FieldLabel htmlFor="contact-email">Email</FieldLabel>
                <Input
                  ref={emailInputRef}
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  onBlur={() => handleBlur("email")}
                  aria-invalid={Boolean(errors.email) || undefined}
                  aria-describedby={
                    errors.email ? "contact-email-error" : undefined
                  }
                  className="h-11"
                />
                {errors.email ? (
                  <FieldError id="contact-email-error">
                    {errors.email}
                  </FieldError>
                ) : null}
              </Field>

              <Field data-invalid={Boolean(errors.message) || undefined}>
                <FieldLabel htmlFor="contact-message">Message</FieldLabel>
                <Textarea
                  ref={messageInputRef}
                  id="contact-message"
                  name="message"
                  rows={5}
                  placeholder="Tell me about your project, role, or timeline..."
                  value={values.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  onBlur={() => handleBlur("message")}
                  aria-invalid={Boolean(errors.message) || undefined}
                  aria-describedby={
                    errors.message ? "contact-message-error" : undefined
                  }
                />
                {errors.message ? (
                  <FieldError id="contact-message-error">
                    {errors.message}
                  </FieldError>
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

            <div className="flex items-center justify-end">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full px-6 sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    Sending message...
                  </>
                ) : (
                  "Send message"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

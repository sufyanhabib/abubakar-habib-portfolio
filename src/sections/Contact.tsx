import React, { useCallback, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import {
  AlertCircle,
  CheckCircle2,
  Github,
  Mail,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { Section } from "@/components/Section";
import { portfolioData } from "@/data/portfolio";
import { Button } from "@/components/ui/button";
import { useSound } from "@/components/SoundProvider";
import {
  BLUEPRINT_LIMITS,
  db,
  handleFirestoreError,
  OperationType,
} from "@/firebase";
import {
  getFriendlyFirebaseError,
  isStructuredFirestoreError,
} from "@/lib/firebaseErrors";

interface InlineContactError {
  message: string;
  retryAction?: () => void;
}

export function Contact() {
  const { identity } = portfolioData;
  const { playUiSound } = useSound();

  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState(false);
  const [inlineError, setInlineError] = useState<InlineContactError | null>(null);

  const reportFirestoreFailure = useCallback(
    (
      error: unknown,
      operationType: OperationType,
      path: string,
      retryAction?: () => void
    ) => {
      if (!isStructuredFirestoreError(error)) {
        try {
          handleFirestoreError(error, operationType, path);
        } catch {
          // Structured FirestoreErrorInfo has been logged to console.error; keep error localized to Contact card
        }
      }
      setInlineError({
        message: getFriendlyFirebaseError(error, { scope: "contact", operationType }),
        retryAction,
      });
      playUiSound("error");
    },
    [playUiSound]
  );

  const submitMessage = async () => {
    setValidationError(null);
    setInlineError(null);
    setSentNotice(false);

    const trimmedName = senderName
      .trim()
      .slice(0, BLUEPRINT_LIMITS.contactMessage.senderNameMax);
    const trimmedEmail = senderEmail
      .trim()
      .slice(0, BLUEPRINT_LIMITS.email.maxLength);
    const trimmedMessage = message
      .trim()
      .slice(0, BLUEPRINT_LIMITS.contactMessage.messageMax);

    if (trimmedName.length < BLUEPRINT_LIMITS.contactMessage.senderNameMin) {
      playUiSound("error");
      setValidationError(
        `Name must be at least ${BLUEPRINT_LIMITS.contactMessage.senderNameMin} characters.`
      );
      return;
    }

    if (
      trimmedEmail.length < BLUEPRINT_LIMITS.email.minLength ||
      !BLUEPRINT_LIMITS.email.pattern.test(trimmedEmail)
    ) {
      playUiSound("error");
      setValidationError("Please enter a valid email address.");
      return;
    }

    if (trimmedMessage.length < BLUEPRINT_LIMITS.contactMessage.messageMin) {
      playUiSound("error");
      setValidationError(
        `Message must be at least ${BLUEPRINT_LIMITS.contactMessage.messageMin} characters.`
      );
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, "contactMessages"), {
        senderName: trimmedName,
        senderEmail: trimmedEmail,
        message: trimmedMessage,
        status: "new",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Optional non-blocking email forwarding via Web3Forms
      const web3FormsKey = (
        import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined
      )?.trim();
      if (web3FormsKey) {
        void fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: web3FormsKey,
            subject: `New Portfolio Inquiry from ${trimmedName}`,
            from_name: trimmedName,
            name: trimmedName,
            email: trimmedEmail,
            replyto: trimmedEmail,
            message: trimmedMessage,
          }),
        }).catch(() => {
          // Non-blocking notification; inquiry is already persisted in Firestore
        });
      }

      setSenderName("");
      setSenderEmail("");
      setMessage("");
      setSentNotice(true);
      playUiSound("success");
    } catch (error) {
      reportFirestoreFailure(error, OperationType.CREATE, "contactMessages", () => {
        void submitMessage();
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitMessage();
  };

  return (
    <Section
      id="contact"
      title="Let's Connect"
      subtitle="Interested in working together or just want to talk tech?"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        <div className="flex flex-col justify-between space-y-10">
          <div className="space-y-5">
            <h3 className="text-fluid-h3 font-display font-semibold tracking-tight text-balance max-w-xl">
              Building the future of{" "}
              <span className="text-primary italic whitespace-nowrap">systems</span>{" "}
              and{" "}
              <span className="text-primary italic whitespace-nowrap">interfaces.</span>
            </h3>
            <p className="text-muted-foreground text-base sm:text-lg max-w-lg leading-[1.62] font-normal">
              I&apos;m currently open to Frontend Developer and Network Engineer roles. If you&apos;re looking for an engineer with a systems mindset and a passion for polished UI, let&apos;s talk.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-50/85 dark:bg-zinc-900/55 border border-zinc-200/90 dark:border-zinc-800/90">
              <div className="h-11 w-11 rounded-xl bg-white dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/70 flex items-center justify-center shrink-0">
                <Mail className="h-4.5 w-4.5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-muted-foreground">
                  Email
                </p>
                <a
                  href={`mailto:${identity.email}`}
                  className="text-sm sm:text-base font-medium hover:text-primary transition-colors break-all sm:break-normal"
                >
                  {identity.email}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-50/85 dark:bg-zinc-900/55 border border-zinc-200/90 dark:border-zinc-800/90">
              <div className="h-11 w-11 rounded-xl bg-white dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/70 flex items-center justify-center shrink-0">
                <Github className="h-4.5 w-4.5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-muted-foreground">
                  GitHub
                </p>
                <a
                  href={identity.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm sm:text-base font-medium hover:text-primary transition-colors"
                >
                  github.com/sufyanhabib
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-zinc-50/90 dark:bg-zinc-900/60 border border-zinc-200/90 dark:border-zinc-800/90 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-10 space-y-6 shadow-xs">
          {inlineError && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-xl px-4 py-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{inlineError.message}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {inlineError.retryAction && (
                  <button
                    type="button"
                    onClick={inlineError.retryAction}
                    disabled={submitting}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono border border-destructive/30 hover:bg-destructive/15 transition-colors"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInlineError(null)}
                  className="p-1 rounded-md hover:bg-destructive/15 transition-colors"
                  aria-label="Dismiss error"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] font-mono font-medium uppercase tracking-[0.16em] text-muted-foreground"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  autoComplete="name"
                  minLength={BLUEPRINT_LIMITS.contactMessage.senderNameMin}
                  maxLength={BLUEPRINT_LIMITS.contactMessage.senderNameMax}
                  value={senderName}
                  onChange={(e) => {
                    setSenderName(e.target.value);
                    setValidationError(null);
                    setSentNotice(false);
                  }}
                  className="w-full bg-white dark:bg-zinc-950/80 border border-zinc-300/85 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="Your Name"
                />
              </div>
              <div className="space-y-2.5">
                <label
                  htmlFor="contact-email"
                  className="block text-[11px] font-mono font-medium uppercase tracking-[0.16em] text-muted-foreground"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  autoComplete="email"
                  minLength={BLUEPRINT_LIMITS.email.minLength}
                  maxLength={BLUEPRINT_LIMITS.email.maxLength}
                  value={senderEmail}
                  onChange={(e) => {
                    setSenderEmail(e.target.value);
                    setValidationError(null);
                    setSentNotice(false);
                  }}
                  className="w-full bg-white dark:bg-zinc-950/80 border border-zinc-300/85 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] font-mono font-medium uppercase tracking-[0.16em] text-muted-foreground"
                >
                  Message
                </label>
                <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
                  {message.trim().length} / {BLUEPRINT_LIMITS.contactMessage.messageMax}
                </span>
              </div>
              <textarea
                id="contact-message"
                rows={4}
                required
                minLength={BLUEPRINT_LIMITS.contactMessage.messageMin}
                maxLength={BLUEPRINT_LIMITS.contactMessage.messageMax}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setValidationError(null);
                  setSentNotice(false);
                }}
                className="w-full bg-white dark:bg-zinc-950/80 border border-zinc-300/85 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                placeholder="How can I help you?"
              />
            </div>

            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-xl px-4 py-2.5"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}

            {sentNotice && (
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 rounded-xl px-4 py-3">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Message sent! Thanks for reaching out — I&apos;ll get back to you soon.</span>
              </div>
            )}

            <Button
              type="submit"
              data-sound="click"
              size="lg"
              disabled={submitting}
              className="w-full rounded-xl py-6 text-xs font-medium uppercase tracking-widest"
            >
              {submitting ? "Sending..." : "Send Message"}
              <Send className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </Section>
  );
}


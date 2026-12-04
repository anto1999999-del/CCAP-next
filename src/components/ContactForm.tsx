"use client";

import { useActionState, useRef } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { submitContactForm, type ContactState } from "@/app/actions/contact";
import { useRecaptcha } from "@/lib/useRecaptcha";
import { useLeadOnSuccess } from "@/lib/analytics/useLeadOnSuccess";
import {
  FIELD_ERROR,
  FIELD_INPUT,
  FIELD_LABEL,
  FORM_CARD,
  FORM_STATUS,
} from "@/components/ui/form";

/**
 * Contact form.
 *
 * Posts to a server action, so validation, reCAPTCHA and sending all happen on
 * the server and the form keeps working without JavaScript once hydrated.
 *
 * One behaviour change from the original, deliberate: the submit button used to
 * lock for a fixed 60 seconds after every send, with a visible countdown. That
 * stopped genuine visitors sending a follow-up while doing nothing about anyone
 * posting to the endpoint directly. The button is now disabled only while the
 * request is in flight, and abuse is handled server-side by a real rate limit.
 */

const INITIAL_STATE: ContactState = { status: "idle" };

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className={FIELD_ERROR} role="alert">
      {message}
    </p>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="group btn-primary h-12 w-full focus-visible:ring-brand/40 focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[200px]"
    >
      {pending ? (
        <>
          <svg
            className="h-5 w-5 animate-spin text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Sending…</span>
        </>
      ) : (
        <>
          <span>Send Message</span>
          <ArrowRight
            size={16}
            weight="bold"
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5"
          />
        </>
      )}
    </button>
  );
}

export default function ContactForm() {
  const [state, formAction] = useActionState(submitContactForm, INITIAL_STATE);
  useLeadOnSuccess(state, "contact");

  /*
    What was typed last time, handed back by the action when it refused.

    React empties a form once its action has run, so without this a mistyped
    email address also threw away the message somebody had just written out.
    On success there are no values and the form empties, which is correct.
  */
  const values = state.values ?? {};
  const executeRecaptcha = useRecaptcha();
  const formRef = useRef<HTMLFormElement>(null);

  /**
   * Mints a fresh reCAPTCHA token and puts it on the payload before the action
   * runs. Tokens are short-lived, so one is taken per submission rather than
   * held from page load.
   */
  async function handleAction(formData: FormData) {
    const token = await executeRecaptcha("contact");
    if (token) formData.set("recaptchaToken", token);
    formAction(formData);
  }

  const errors = state.errors ?? {};

  return (
    <div className={FORM_CARD}>
      {state.status !== "idle" && state.message && (
        <div
          role="status"
          aria-live="polite"
          className={
            FORM_STATUS[state.status === "success" ? "success" : "error"]
          }
        >
          {state.message}
        </div>
      )}

      <form ref={formRef} id="contact" action={handleAction} noValidate>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="name" className={FIELD_LABEL}>
              Full Name
            </label>
            <input
              id="name"
              name="name"
              defaultValue={values.name ?? ""}
              type="text"
              required
              autoComplete="name"
              maxLength={100}
              aria-invalid={Boolean(errors.name)}
              className={FIELD_INPUT}
              placeholder="Enter your full name"
            />
            <FieldError message={errors.name} />
          </div>

          <div>
            <label htmlFor="subject" className={FIELD_LABEL}>
              Subject
            </label>
            <input
              id="subject"
              name="subject"
              defaultValue={values.subject ?? ""}
              type="text"
              required
              maxLength={150}
              aria-invalid={Boolean(errors.subject)}
              className={FIELD_INPUT}
              placeholder="What can we help you with?"
            />
            <FieldError message={errors.subject} />
          </div>

          <div>
            <label htmlFor="email" className={FIELD_LABEL}>
              Email Address
            </label>
            <input
              id="email"
              name="email"
              defaultValue={values.email ?? ""}
              type="email"
              required
              autoComplete="email"
              maxLength={254}
              aria-invalid={Boolean(errors.email)}
              className={FIELD_INPUT}
              placeholder="Enter your email address"
            />
            <FieldError message={errors.email} />
          </div>

          <div>
            <label htmlFor="phone" className={FIELD_LABEL}>
              Phone Number
            </label>
            <input
              id="phone"
              name="phone"
              defaultValue={values.phone ?? ""}
              type="tel"
              required
              autoComplete="tel"
              maxLength={30}
              aria-invalid={Boolean(errors.phone)}
              className={FIELD_INPUT}
              placeholder="Enter your phone number"
            />
            <FieldError message={errors.phone} />
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="message" className={FIELD_LABEL}>
            Message Details
          </label>
          <textarea
            id="message"
            name="message"
            defaultValue={values.message ?? ""}
            rows={6}
            required
            maxLength={4000}
            aria-invalid={Boolean(errors.message)}
            className={`${FIELD_INPUT} min-h-[140px] resize-y`}
            placeholder="Tell us how we can assist you..."
          />
          <FieldError message={errors.message} />
        </div>

        <div className="mt-6 flex">
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}

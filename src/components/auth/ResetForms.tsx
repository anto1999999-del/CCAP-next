"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  requestPasswordReset,
  resetPassword,
  type ResetState,
} from "@/app/actions/auth";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/credentials";
import { site } from "@/lib/site";
import { AuthHeading, AuthShell } from "./AuthForms";

/**
 * Asking for a reset link, and using one.
 *
 * The request form always answers the same way, whether or not the address has
 * an account here. That is not vagueness for its own sake: a form that says "no
 * account with that email" is a way of finding out who has one.
 */

const EMPTY: ResetState = {};

/* The same frame as signing in, with a different photo of the yard on each
   step so the pages do not look like one screen that failed to change. */
function Shell({
  title,
  intro,
  image,
  children,
}: {
  title: string;
  intro: string;
  image: string;
  children: React.ReactNode;
}) {
  return (
    <AuthShell image={image}>
      <AuthHeading title={title} intro={intro} />
      {children}
    </AuthShell>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, EMPTY);

  return (
    <Shell
      title="Forgotten your password"
      intro="Tell us your email address and we will send you a link to set a new one."
      image="/images/12.webp"
    >
      {state.done ? (
        <>
          <p
            role="status"
            className="border-snow-line bg-snow rounded-control border p-4 text-sm text-black"
          >
            {state.message}
          </p>
          <p className="text-graphite mt-6 text-sm">
            Nothing arrived? Check the spam folder, or call us on{" "}
            <a
              href={`tel:${site.contact.phoneE164}`}
              className="text-brand font-semibold"
            >
              {site.contact.phone}
            </a>
            .
          </p>
        </>
      ) : (
        <form action={action} className="space-y-5">
          <Field
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            error={state.errors?.email}
          />
          {state.message && <Problem message={state.message} />}
          <Submit>Send the link</Submit>
        </form>
      )}

      <p className="border-snow-line text-graphite mt-8 border-t pt-6 text-sm">
        Remembered it?{" "}
        <Link href="/login" className="text-brand font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </Shell>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, EMPTY);

  if (state.done) {
    return (
      <Shell
        title="Password changed"
        intro="You can sign in with it now."
        image="/images/5.webp"
      >
        <Link
          href="/login"
          className="bg-brand hover:bg-brand-hover rounded-control flex h-12 w-full items-center justify-center px-5 text-sm font-semibold text-white transition-colors"
        >
          Sign in
        </Link>
      </Shell>
    );
  }

  return (
    <Shell
      title="Set a new password"
      intro="Choose something you have not used elsewhere."
      image="/images/5.webp"
    >
      <form action={action} className="space-y-5">
        <input type="hidden" name="token" value={token} />
        <Field
          name="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters. Length beats symbols.`}
          error={state.errors?.password}
        />
        <Field
          name="confirm"
          label="Type it again"
          type="password"
          autoComplete="new-password"
          error={state.errors?.confirm}
        />
        {state.message && <Problem message={state.message} />}
        <Submit>Change my password</Submit>
      </form>
    </Shell>
  );
}

function Field({
  name,
  label,
  type,
  autoComplete,
  hint,
  error,
}: {
  name: string;
  label: string;
  type: string;
  autoComplete: string;
  hint?: string;
  error?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-black"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        aria-invalid={error ? true : undefined}
        className={`focus:ring-brand/15 rounded-control h-12 w-full border bg-white px-4 text-base text-black transition-colors focus:ring-4 focus:outline-none ${
          error ? "border-brand" : "focus:border-brand border-snow-line"
        }`}
      />
      {hint && <p className="text-graphite mt-2 text-sm">{hint}</p>}
      {error && <p className="text-brand mt-2 text-sm">{error}</p>}
    </div>
  );
}

function Problem({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="border-brand/30 bg-brand/5 rounded-control border p-3.5 text-sm text-black"
    >
      {message}
    </p>
  );
}

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-brand hover:bg-brand-hover rounded-control h-12 w-full px-5 text-sm font-semibold text-white transition-colors disabled:opacity-60"
    >
      {pending ? "Please wait..." : children}
    </button>
  );
}

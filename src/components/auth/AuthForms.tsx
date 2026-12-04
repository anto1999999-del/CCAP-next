"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import {
  ClipboardText,
  Package,
  Phone,
  Truck,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { register, signIn, type AuthState } from "@/app/actions/auth";
import GoogleSignIn from "./GoogleSignIn";
import Container from "@/components/layout/Container";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/credentials";
import { site } from "@/lib/site";
import { PAGE_PHOTOS } from "@/lib/content/yard-photos";

/**
 * Sign in, or create an account.
 *
 * Both on one page, because from a customer's side they are the same decision:
 * "I want to see my orders". Which form is showing is the only thing this
 * component tracks; everything else is the server's answer.
 *
 * Laid out as the form beside a photograph of the yard rather than a form
 * floating in the middle of a black page. The panel on the photo says why an
 * account is worth having, which is the question somebody is actually asking
 * when a sign-in page appears in front of them.
 */

const EMPTY: AuthState = {};

const REASONS: { Glyph: Icon; text: string }[] = [
  { Glyph: Package, text: "Your orders and their status, in one place" },
  { Glyph: Truck, text: "Delivery details filled in for you at checkout" },
  {
    Glyph: ClipboardText,
    text: "A record of every part you have bought from us",
  },
];

/**
 * The frame every account page without a session sits in: sign in, the
 * password reset pages, and the expired-link notice.
 *
 * One frame so the four read as one place. A light section, like the home
 * page's contact band, because a form is read and filled in, and dark text on
 * white is what people fill forms in on everywhere else. The photograph is the
 * yard itself, so the page still looks like this business and not a template.
 */
export function AuthShell({
  image,
  aside,
  children,
}: {
  /** Path under /images: one of the yard's own photographs. */
  image: string;
  /** Laid over the photo on wide screens, under it on a phone. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="bg-snow font-body py-12 text-black md:py-20">
      <Container className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Tighter on a phone: Google's button is a fixed 320px wide, and with
            the wider padding it pushed the card past the screen edge. */}
        <div className="rounded-tile border-snow-line min-w-0 border bg-white px-5 py-8 sm:p-10 lg:col-span-6 xl:col-span-5">
          {children}
        </div>

        <div className="relative flex flex-col gap-4 lg:col-span-6 lg:min-h-[520px] xl:col-span-7">
          {/* Decorative: the page says nothing that depends on seeing it. */}
          <div className="rounded-tile relative aspect-[16/10] overflow-hidden lg:absolute lg:inset-0 lg:aspect-auto">
            <Image
              src={image}
              alt=""
              fill
              preload
              sizes="(min-width: 1280px) 700px, (min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          {aside && (
            <div className="rounded-tile border-snow-line relative border bg-white p-6 sm:p-7 lg:absolute lg:right-5 lg:bottom-5 lg:left-5 lg:max-w-md lg:border-0 lg:shadow-2xl lg:shadow-black/25">
              {aside}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

/** The page heading inside the card: the page's one H1. */
export function AuthHeading({
  title,
  intro,
}: {
  title: string;
  intro: ReactNode;
}) {
  return (
    <>
      <h1 className="heading-page mb-3">{title}</h1>
      <p className="text-graphite mb-8 text-[0.95rem] leading-relaxed">
        {intro}
      </p>
    </>
  );
}

export default function AuthForms({
  next,
  initialMode = "signin",
}: {
  next: string;
  /*
    Which form to open on. It comes from the URL rather than living only in
    this component, so "Create an account" in the header can land somebody on
    the right form: two links to the same page cannot switch a piece of state
    they have no way of reaching.
  */
  initialMode?: "signin" | "register";
}) {
  const [mode, setMode] = useState<"signin" | "register">(initialMode);

  const why = (
    <>
      <p className="text-brand mb-2 text-sm font-semibold">{site.name}</p>
      <h2 className="font-display mb-5 text-[1.6rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance">
        Your parts, your orders, in one place.
      </h2>

      <ul className="space-y-3">
        {REASONS.map(({ Glyph, text }) => (
          <li key={text} className="flex items-center gap-3 text-[0.95rem]">
            <span className="bg-brand/10 text-brand rounded-control inline-flex h-10 w-10 shrink-0 items-center justify-center">
              <Glyph size={20} weight="duotone" aria-hidden="true" />
            </span>
            {text}
          </li>
        ))}
      </ul>

      <p className="text-graphite border-snow-line mt-5 flex items-center gap-2 border-t pt-5 text-sm">
        <Phone
          size={16}
          weight="fill"
          className="text-brand"
          aria-hidden="true"
        />
        Prefer to talk to somebody?{" "}
        <a
          href={`tel:${site.contact.phoneE164}`}
          className="font-semibold text-black hover:underline"
        >
          {site.contact.phone}
        </a>
      </p>
    </>
  );

  return (
    <AuthShell image={PAGE_PHOTOS.signIn.src} aside={why}>
      <AuthHeading
        title={mode === "signin" ? "Sign in" : "Create an account"}
        intro={
          mode === "signin"
            ? "Welcome back."
            : "It takes a moment, and your next order fills itself in."
        }
      />

      {/*
        Google first, deliberately. Most of the accounts on this site were
        created with it and have no password, so for most people the form
        below is not the way in.
      */}
      <GoogleSignIn next={next} />

      <div className="my-6 flex items-center gap-4">
        <span className="bg-snow-line h-px flex-1" />
        <span className="text-graphite text-sm">Or with your email</span>
        <span className="bg-snow-line h-px flex-1" />
      </div>

      {mode === "signin" ? <SignInForm next={next} /> : <RegisterForm />}

      <p className="border-snow-line text-graphite mt-8 border-t pt-6 text-sm">
        {mode === "signin" ? "No account yet? " : "Already have one? "}
        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "register" : "signin")}
          className="text-brand font-semibold hover:underline"
        >
          {mode === "signin" ? "Create one" : "Sign in"}
        </button>
      </p>
    </AuthShell>
  );
}

function SignInForm({ next }: { next: string }) {
  const [state, action] = useActionState(signIn, EMPTY);

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <Field
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={state.errors?.email}
      />
      <Field
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={state.errors?.password}
      />

      <Problem message={state.message} />
      <Submit>Sign in</Submit>

      <p className="text-center text-sm">
        <Link
          href="/forgot-password"
          className="text-graphite transition-colors hover:text-black"
        >
          Forgotten your password?
        </Link>
      </p>
    </form>
  );
}

function RegisterForm() {
  const [state, action] = useActionState(register, EMPTY);

  return (
    <form action={action} className="space-y-5">
      <Field
        name="name"
        label="Full name"
        type="text"
        autoComplete="name"
        error={state.errors?.name}
      />
      <Field
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={state.errors?.email}
      />
      <Field
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters. Length beats symbols.`}
        error={state.errors?.password}
      />

      <Problem message={state.message} />
      <Submit>Create account</Submit>
    </form>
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
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`]
    .filter(Boolean)
    .join(" ");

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
        aria-describedby={describedBy || undefined}
        className={`focus:ring-brand/15 rounded-control h-12 w-full border bg-white px-4 text-base text-black transition-colors focus:ring-4 focus:outline-none ${
          error ? "border-brand" : "focus:border-brand border-snow-line"
        }`}
      />
      {hint && (
        <p id={`${name}-hint`} className="text-graphite mt-2 text-sm">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="text-brand mt-2 text-sm">
          {error}
        </p>
      )}
    </div>
  );
}

function Problem({ message }: { message?: string }) {
  if (!message) return null;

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
      className="bg-brand hover:bg-brand-hover focus-visible:ring-brand rounded-control h-12 w-full px-5 text-sm font-semibold text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:outline-none disabled:opacity-60"
    >
      {pending ? "Please wait..." : children}
    </button>
  );
}

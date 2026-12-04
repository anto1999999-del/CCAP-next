"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import {
  submitSaleOffer,
  type SaleOfferState,
} from "@/app/actions/sell-your-car";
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
 * "Sell your car" offer form.
 *
 * Mirrors the contact form: posts to a server action, which validates,
 * rate-limits and verifies reCAPTCHA before sending anything.
 *
 * The original locked its submit button for 100 seconds after each send and
 * counted down at the visitor. That is replaced by a disabled state while the
 * request is in flight, with abuse handled server-side.
 */

const INITIAL_STATE: SaleOfferState = { status: "idle" };

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className={FIELD_ERROR} role="alert">
      {message}
    </p>
  );
}

/** One labelled input, so the eleven fields do not repeat their wrapper. */
function Field({
  name,
  label,
  error,
  ...input
}: {
  name: string;
  label: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className={FIELD_LABEL}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        className={FIELD_INPUT}
        {...input}
      />
      <FieldError message={error} />
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="group btn-primary h-12 w-full focus-visible:ring-brand/40 focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <span className="flex items-center justify-center gap-2">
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
          Sending…
        </span>
      ) : (
        <>
          Submit sale offer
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

export default function SellYourCarForm() {
  const [state, formAction] = useActionState(submitSaleOffer, INITIAL_STATE);
  useLeadOnSuccess(state, "sell_car");

  /*
    What was typed last time, handed back by the action when it refused.

    React empties a form once its action has run, so without this a single bad
    year threw away the make, the model, the odometer and the phone number with
    it. On success there are no values and the form empties, which is correct.
  */
  const values = state.values ?? {};
  const executeRecaptcha = useRecaptcha();
  const errors = state.errors ?? {};

  async function handleAction(formData: FormData) {
    const token = await executeRecaptcha("sellyourcar");
    if (token) formData.set("recaptchaToken", token);
    formAction(formData);
  }

  return (
    <form action={handleAction} noValidate>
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

        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field
              name="fullName"
              defaultValue={values.fullName ?? ""}
              label="Full Name"
              type="text"
              required
              autoComplete="name"
              placeholder="Enter your full name"
              error={errors.fullName}
            />
            <Field
              name="location"
              defaultValue={values.location ?? ""}
              label="Location"
              type="text"
              required
              placeholder="Your location"
              error={errors.location}
            />
            <Field
              name="phone"
              defaultValue={values.phone ?? ""}
              label="Phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="Your phone number"
              error={errors.phone}
            />
            <Field
              name="vehicleModel"
              defaultValue={values.vehicleModel ?? ""}
              label="Vehicle Model"
              type="text"
              required
              placeholder="e.g., Toyota Camry"
              error={errors.vehicleModel}
            />
            <Field
              name="email"
              defaultValue={values.email ?? ""}
              label="Email"
              type="email"
              required
              autoComplete="email"
              placeholder="your.email@example.com"
              error={errors.email}
            />
            <Field
              name="vehicleYear"
              defaultValue={values.vehicleYear ?? ""}
              label="Vehicle Year"
              type="number"
              required
              placeholder="e.g., 2020"
              error={errors.vehicleYear}
            />
            <Field
              name="bodyCondition"
              defaultValue={values.bodyCondition ?? ""}
              label="Condition of Vehicle Body"
              type="text"
              required
              placeholder="e.g., Excellent, Good, Fair"
              error={errors.bodyCondition}
            />
            <Field
              name="mechanicalCondition"
              defaultValue={values.mechanicalCondition ?? ""}
              label="Condition of Vehicle Mechanically"
              type="text"
              required
              placeholder="e.g., Excellent, Good, Fair"
              error={errors.mechanicalCondition}
            />
          </div>

          <fieldset>
            <legend className={FIELD_LABEL}>Drivable</legend>
            <div className="flex items-center gap-3">
              {(["yes", "no"] as const).map((value) => (
                <label
                  key={value}
                  className="rounded-control border-snow-line bg-snow has-[:checked]:border-brand has-[:checked]:bg-white flex h-11 cursor-pointer items-center gap-2.5 border px-4 text-[0.95rem] text-black transition-colors"
                >
                  <input
                    type="radio"
                    name="drivable"
                    value={value}
                    defaultChecked={values.drivable === value}
                    required
                    className="accent-brand h-4 w-4"
                  />
                  <span className="capitalize">{value}</span>
                </label>
              ))}
            </div>
            <FieldError message={errors.drivable} />
          </fieldset>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field
              name="odometer"
              defaultValue={values.odometer ?? ""}
              label="Odometer"
              type="number"
              required
              placeholder="e.g., 50000"
              error={errors.odometer}
            />
            <Field
              name="askingPrice"
              defaultValue={values.askingPrice ?? ""}
              label="Asking Price"
              type="text"
              required
              placeholder="e.g., $5,000"
              error={errors.askingPrice}
            />
          </div>

          <SubmitButton />
        </div>
      </div>
    </form>
  );
}

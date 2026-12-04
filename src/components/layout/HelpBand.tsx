"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone } from "@phosphor-icons/react/dist/ssr";
import { usePathname } from "next/navigation";
import Container from "./Container";
import { site } from "@/lib/site";

/**
 * The band above the footer.
 *
 * Not shown on the account and admin pages. Somebody working through the
 * morning's orders does not need to be asked whether they can find the part
 * they need, and a sales pitch under a dashboard makes it look like a shop
 * rather than a tool.
 *
 * A client component only because it needs the current path. It renders no
 * state of its own and adds nothing to the pages that do show it.
 */
const HIDDEN_ON = [
  "/dashboard",
  "/manage-orders",
  "/manage-users",
  "/my-account",
  "/orders",
  "/login",
  "/forgot-password",
  "/reset-password",
];

export default function HelpBand() {
  const pathname = usePathname();
  if (HIDDEN_ON.some((path) => pathname.startsWith(path))) return null;

  /* A single card rather than a full-width banner: the last thing a visitor
     who has not found their part sees, with the phone first and a real photo
     of the yard beside it. */
  return (
    <div className="bg-night font-body py-12 md:py-16">
      <Container>
        <div className="border-night-line bg-night-raised rounded-tile grid overflow-hidden border md:grid-cols-12">
          <div className="flex flex-col justify-center p-7 sm:p-10 md:col-span-7">
            <h3 className="font-display text-[clamp(1.6rem,2.4vw,2.1rem)] leading-tight font-semibold tracking-[-0.02em] text-white">
              Can&rsquo;t find the part you need?
            </h3>
            <p className="text-haze mt-3 max-w-[46ch] text-[0.95rem] leading-relaxed">
              We hold thousands more than are listed, and we can source what we
              do not have. Tell us the car and the part.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={`tel:${site.contact.phoneE164}`}
                data-phone-location="help_band"
                className="bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold text-white transition-colors"
              >
                <Phone size={16} weight="fill" aria-hidden="true" />
                Call {site.contact.phone}
              </a>
              <Link
                href="/contact"
                className="group rounded-control inline-flex h-11 items-center gap-2 bg-white/[0.06] px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.12]"
              >
                Send an enquiry
                <ArrowRight
                  size={15}
                  weight="bold"
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>

          <div className="relative hidden min-h-[240px] md:col-span-5 md:block">
            <Image
              src="/images/9.webp"
              alt=""
              fill
              sizes="40vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="from-night-raised absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r to-transparent"
            />
          </div>
        </div>
      </Container>
    </div>
  );
}

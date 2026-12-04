import {
  Clock,
  EnvelopeSimple,
  MapPin,
  Phone,
} from "@phosphor-icons/react/dist/ssr";
import ContactForm from "@/components/ContactForm";
import { site } from "@/lib/site";

/**
 * "Contact Us": the ways to reach the yard beside the form.
 *
 * The form is the shared one, so enquiries keep arriving exactly as they do
 * now; only the setting around it is new. It is styled for a dark ground, so
 * it sits on one.
 */
export default function HomeContact() {
  const details = [
    {
      Glyph: Phone,
      label: site.contact.phone,
      href: `tel:${site.contact.phoneE164}`,
    },
    {
      Glyph: EnvelopeSimple,
      label: site.contact.email,
      href: `mailto:${site.contact.email}`,
    },
    { Glyph: MapPin, label: site.address.displayLine, href: "/contact" },
    {
      Glyph: Clock,
      label: site.hours.shortLine,
      href: null,
    },
  ];

  return (
    <section className="bg-snow font-body py-14 text-black md:py-20">
      <div className="mx-auto grid w-full max-w-[1280px] gap-10 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <p className="text-brand mb-3 text-sm font-semibold">
            Central Coast NSW
          </p>
          <h2 className="heading-section mb-4">Contact Us</h2>
          <p className="text-graphite mb-8 max-w-[46ch] text-[0.95rem] leading-relaxed">
            Have a question or need assistance? Our team is here to help. Fill
            in the form and we&apos;ll get back to you as soon as possible.
          </p>

          <ul className="space-y-2">
            {details.map(({ Glyph, label, href }) => {
              const body = (
                <>
                  <span className="bg-brand/10 text-brand rounded-control inline-flex h-10 w-10 shrink-0 items-center justify-center">
                    <Glyph size={19} weight="duotone" aria-hidden="true" />
                  </span>
                  <span className="text-[0.95rem] font-medium">{label}</span>
                </>
              );
              const row =
                "rounded-control flex min-h-14 items-center gap-4 p-2";
              return (
                <li key={label}>
                  {href ? (
                    <a
                      href={href}
                      className={`${row} transition-colors hover:bg-white`}
                    >
                      {body}
                    </a>
                  ) : (
                    <div className={row}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}

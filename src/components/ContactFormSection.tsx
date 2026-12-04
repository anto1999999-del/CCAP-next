import ContactForm from "./ContactForm";
import Container from "./layout/Container";

/**
 * The contact block.
 *
 * Appears at the foot of About, Gallery, the articles and the legal pages. The
 * heading and intro are server-rendered; only the form itself is interactive.
 *
 * Laid out as the home page's contact section is: the light ground, the words
 * on the left and the form on a dark card on the right. The form is styled for
 * a dark ground, so it brings one with it.
 *
 * On the old site this block lived inside the footer, which decided whether to
 * show it by inspecting the URL against two hardcoded lists of paths. Here it
 * is a section a page chooses to include, so the decision sits with the page
 * that owns it.
 */
export default function ContactFormSection({
  className = "",
}: {
  className?: string;
}) {
  return (
    <section
      className={`bg-snow font-body py-14 text-black md:py-20 ${className}`}
    >
      <Container className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-brand mb-3 text-sm font-semibold">
            Central Coast NSW
          </p>
          <h2 className="font-display mb-4 text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
            Contact Us
          </h2>
          <p className="text-graphite max-w-[46ch] text-[0.95rem] leading-relaxed">
            Have a question or need assistance? Our team is here to help. Fill
            in the form below and we&apos;ll get back to you as soon as
            possible.
          </p>
        </div>

        <div className="bg-night rounded-tile p-4 text-white sm:p-6 lg:col-span-7">
          <ContactForm />
        </div>
      </Container>
    </section>
  );
}

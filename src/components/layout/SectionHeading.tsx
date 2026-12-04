/**
 * The heading at the top of a section.
 *
 * One component because there were three treatments in use and no rule about
 * which went where: centred with a red bar under it, left-aligned with a
 * small-caps label, and one heading in red on a site where every other heading
 * is white. Reading down a page, that is what made each section look like it
 * came from a different site.
 *
 * The eyebrow does the job the red bar was doing, and does it with words. A
 * three-pixel rule under a heading says "this is a heading", which the heading
 * already said.
 */
export default function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "center",
  className = "",
}: {
  /** Small caps above the heading. Say something; do not label it "Section". */
  eyebrow?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  /**
   * Centred for marketing sections, left for anything a person works through:
   * a form, a list, a table. Reading a long block is easier from a fixed left
   * edge, and centred text under a centred heading has no fixed edge at all.
   */
  align?: "center" | "left";
  className?: string;
}) {
  const centred = align === "center";

  return (
    <div
      className={`${centred ? "mx-auto max-w-3xl text-center" : "max-w-3xl"} ${className}`}
    >
      {eyebrow && (
        <p className="text-brand-text mb-3 text-sm font-semibold">
          {eyebrow}
        </p>
      )}

      <h2 className="font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-white">
        {title}
      </h2>

      {intro && (
        <p
          className={`text-haze mt-3 text-[0.95rem] leading-relaxed ${centred ? "mx-auto" : ""}`}
        >
          {intro}
        </p>
      )}
    </div>
  );
}

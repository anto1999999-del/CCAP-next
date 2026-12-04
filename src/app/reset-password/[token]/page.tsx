import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading, AuthShell } from "@/components/auth/AuthForms";
import { ResetPasswordForm } from "@/components/auth/ResetForms";
import { isResetTokenValid } from "@/lib/auth/reset";
import { isConfigured } from "@/lib/db/mongo";
import { site } from "@/lib/site";
import { PAGE_PHOTOS } from "@/lib/content/yard-photos";

export const metadata: Metadata = {
  title: "Set A New Password | Central Coast Auto Parts",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * The page a reset link lands on.
 *
 * The link is checked before the form is shown, so somebody following a link
 * from an old email is told it has expired rather than typing a new password
 * twice and only then finding out.
 */
export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const usable = isConfigured() && (await isResetTokenValid(token));

  if (!usable) {
    return (
      <AuthShell image={PAGE_PHOTOS.resetPassword.src}>
        <AuthHeading
          title="That link has expired"
          intro={`Reset links last an hour and work once. Ask for a fresh one, or call us on ${site.contact.phone} and we will help.`}
        />
        <Link href="/forgot-password" className="btn-primary h-12 w-full">
          Send me a new link
        </Link>
      </AuthShell>
    );
  }

  return <ResetPasswordForm token={token} />;
}

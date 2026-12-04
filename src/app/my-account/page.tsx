import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Phone } from "@phosphor-icons/react/dist/ssr";
import { redirect } from "next/navigation";
import AccountShell, { StatCard } from "@/components/account/AccountShell";
import AccountDetailsForm from "@/components/account/AccountDetailsForm";
import { currentAccount } from "@/lib/auth/accounts";
import { isConfigured } from "@/lib/db/mongo";
import { listForUser } from "@/lib/orders/repository";
import { STATUS_TEXT } from "@/lib/orders/status";
import { formatCents } from "@/lib/parts/price";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "My Profile | Central Coast Auto Parts",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const AU_DATE = new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function MyAccountPage() {
  if (!isConfigured()) redirect("/login");

  const account = await currentAccount();
  if (!account) redirect("/login?next=/my-account");

  const orders = await listForUser(account.id);
  const spentCents = orders.reduce(
    (total, order) => total + order.amountCents,
    0,
  );
  const latest = orders[0];

  return (
    <AccountShell account={account} active="/my-account" title="My profile">
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Orders" value={String(orders.length)} />
        <StatCard
          label="Spent with us"
          value={formatCents(spentCents)}
          tone="brand"
        />
        <StatCard
          label="Last order"
          value={
            latest?.placedAt
              ? AU_DATE.format(new Date(latest.placedAt))
              : "None yet"
          }
          hint={latest?.status}
        />
        <StatCard
          label="Email"
          value={account.email.split("@")[0]}
          hint={`@${account.email.split("@")[1] ?? ""}`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <section className="border-night-line bg-night-raised rounded-tile border p-6 md:p-7">
          <h2 className="font-display mb-1 text-lg font-semibold tracking-[-0.01em]">
            Your details
          </h2>
          <p className="text-haze mb-6 text-[0.9rem] leading-relaxed">
            We fill the checkout in with these, so you do not type them again.
          </p>
          <AccountDetailsForm account={account} />
        </section>

        <div className="space-y-4">
          <section className="border-night-line bg-night-raised rounded-tile border p-6 md:p-7">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 className="font-display text-lg font-semibold tracking-[-0.01em]">
                Recent orders
              </h2>
              <Link
                href="/orders"
                className="group text-brand-text inline-flex items-center gap-1 text-sm font-semibold"
              >
                See all
                <ArrowRight
                  size={14}
                  weight="bold"
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="text-haze text-sm">
                Nothing ordered yet.{" "}
                <Link
                  href="/products"
                  className="text-brand-text hover:underline"
                >
                  Browse parts
                </Link>
                .
              </p>
            ) : (
              <ul className="space-y-3">
                {orders.slice(0, 5).map((order) => (
                  <li
                    key={order.id}
                    className="border-night-line flex items-baseline justify-between gap-4 border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {order.items[0]?.name ?? "Order"}
                        {order.items.length > 1 &&
                          ` +${order.items.length - 1} more`}
                      </p>
                      <p className="text-haze text-xs">
                        {order.placedAt
                          ? AU_DATE.format(new Date(order.placedAt))
                          : ""}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p className="text-sm font-semibold tabular-nums">
                        {formatCents(order.amountCents)}
                      </p>
                      <p
                        className={`text-xs font-semibold ${
                          STATUS_TEXT[order.status] ?? "text-gray-400"
                        }`}
                      >
                        {order.status}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="border-night-line bg-night-raised rounded-tile border p-6 md:p-7">
            <span className="bg-brand/15 text-brand-text rounded-control mb-4 inline-flex h-10 w-10 items-center justify-center">
              <Phone size={20} weight="duotone" aria-hidden="true" />
            </span>
            <h2 className="font-display mb-1 text-lg font-semibold tracking-[-0.01em]">
              Need a hand?
            </h2>
            <p className="text-haze mb-5 text-[0.9rem] leading-relaxed">
              Questions about an order, a return, or a part you cannot find.
            </p>
            <a
              href={`tel:${site.contact.phoneE164}`}
              className="bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold text-white transition-colors"
            >
              <Phone size={16} weight="fill" aria-hidden="true" />
              Call {site.contact.phone}
            </a>
          </section>
        </div>
      </div>
    </AccountShell>
  );
}

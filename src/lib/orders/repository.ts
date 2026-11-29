import "server-only";
import { ObjectId } from "mongodb";
import {
  orders,
  type OrderDocument,
  type OrderEmail,
  type SupplierOrderState,
  type OrderItemDocument,
} from "../db/mongo";
import {
  AWAITING_PAYMENT,
  orderListFilter,
  PAID_AND_VISIBLE,
} from "./list-filter";
import { NEEDS_ACTION, ORDER_STATUSES } from "./types";
import type { Order, OrderStatus, OrderSummary } from "./types";

export { ORDER_STATUSES, NEEDS_ACTION } from "./types";
export type { Order, OrderStatus, OrderSummary } from "./types";

/**
 * Reading and writing orders.
 *
 * The documents are the ones the current site created, so the shapes are its
 * shapes: amounts in dollars, a status string, and a `hidden` flag that keeps
 * an order in the database while leaving it out of the admin's list and totals.
 *
 * Hidden is not deleted, and nothing here deletes an order. A business record
 * of money taken is not something a web page should be able to destroy.
 *
 * Item detail varies with age. Orders placed since the catalogue integration
 * carry the make, model, stock number and shelf tag; the four oldest carry only
 * a name and a price. Everything reading them treats the rest as optional
 * rather than assuming the newer shape.
 */

function itemVehicle(item: OrderItemDocument): string | undefined {
  const parts = [item.year, item.manufacturer, item.model].filter(Boolean);
  return parts.length > 0 ? parts.join(" ").toUpperCase() : undefined;
}

function toOrder(document: OrderDocument): Order {
  return {
    id: document._id.toString(),
    userId: document.user?.toString() ?? "",
    placedAt: document.createdAt?.toISOString() ?? null,
    status: (document.status as OrderStatus) ?? "Pending",
    amountCents: Math.round(Number(document.amount ?? 0) * 100),
    paymentMethod: document.paymentMethod ?? "",
    pickup: document.pickup === true,
    hidden: document.hidden === true,
    ...(document.onTheWayAt
      ? { onTheWayAt: document.onTheWayAt.toISOString() }
      : {}),
    ...(document.deliveredAt
      ? { deliveredAt: document.deliveredAt.toISOString() }
      : {}),
    ...(document.statusHistory?.length
      ? {
          history: document.statusHistory.map((change) => ({
            status: change.status,
            at: change.at.toISOString(),
            by: change.by,
          })),
        }
      : {}),
    ...(document.supplierOrder
      ? {
          supplier: {
            state: document.supplierOrder.state,
            message: document.supplierOrder.message,
            ...(document.supplierOrder.proOrderNumber
              ? { proOrderNumber: document.supplierOrder.proOrderNumber }
              : {}),
          },
        }
      : {}),
    customer: {
      name: document.name ?? "",
      email: document.email ?? "",
      phone: document.phone ?? "",
      address: document.address ?? "",
      address2: document.address2,
      company: document.company,
      state: document.state,
      city: document.city ?? "",
      zipcode: document.zipcode ?? "",
    },
    notes: document.notes,
    items: (document.items ?? []).map((item) => ({
      name: item.name,
      quantity: Number(item.quantity ?? 1),
      priceCents: Math.round(Number(item.price ?? 0) * 100),
      urgId: item.urgId,
      invNumber: item.invNumber,
      stockNo: item.stockNo,
      tag: item.tag,
      manufacturer: item.manufacturer,
      model: item.model,
      year: item.year == null ? undefined : String(item.year),
      itemTypeCode: item.itemTypeCode,
      image: item.image,
      vehicle: itemVehicle(item),
    })),
  };
}

/** One customer's orders, newest first. */
export async function listForUser(userId: string): Promise<Order[]> {
  let id: ObjectId;
  try {
    id = new ObjectId(userId);
  } catch {
    return [];
  }

  const documents = await (
    await orders()
  )
    .find({ user: id })
    .sort({ createdAt: -1 })
    .toArray();

  return documents.map(toOrder);
}

export type OrderQuery = {
  /**
   * Free text over the part, the customer, their phone, address, the order id
   * (whole, or the six characters the emails and the list show) or the
   * Pinnacle work order number.
   */
  search?: string;
  /** One of the four statuses, "Hidden", "Awaiting payment", or nothing for every paid order. */
  status?: string;
  sort?: "newest" | "oldest";
  page?: number;
  perPage?: number;
};

export type OrderPage = {
  orders: Order[];
  page: number;
  pageCount: number;
  total: number;
  from: number;
  to: number;
};

/**
 * The admin's list.
 *
 * Hidden orders are excluded unless they are what was asked for. Search runs
 * over the fields somebody actually has to hand when a customer rings: a part
 * name, their name, a phone number, or an order id read off an email.
 */
export async function listOrders({
  search = "",
  status = "",
  sort = "newest",
  page = 1,
  perPage = 20,
}: OrderQuery = {}): Promise<OrderPage> {
  const collection = await orders();
  const filter = orderListFilter(status, search);

  const total = await collection.countDocuments(filter);
  const size = Math.min(100, Math.max(1, perPage));
  const pageCount = Math.max(1, Math.ceil(total / size));
  const safePage = Math.min(Math.max(1, page), pageCount);

  const documents = await collection
    .find(filter)
    .sort({ createdAt: sort === "oldest" ? 1 : -1 })
    .skip((safePage - 1) * size)
    .limit(size)
    .toArray();

  return {
    orders: documents.map(toOrder),
    page: safePage,
    pageCount,
    total,
    from: total === 0 ? 0 : (safePage - 1) * size + 1,
    to: Math.min(safePage * size, total),
  };
}

/** Record the work order number Pinnacle Pro gave an order. */
export async function recordProOrderNumber(
  orderId: string,
  proOrderNumber: number,
): Promise<void> {
  await (
    await orders()
  ).updateOne(
    { _id: new ObjectId(orderId), supplierOrder: { $exists: true } },
    { $set: { "supplierOrder.proOrderNumber": proOrderNumber } },
  );
}

/** How many orders sit behind each filter, including the hidden ones. */
export async function countByStatus(): Promise<Record<string, number>> {
  const collection = await orders();

  const [visible, hidden, awaiting] = await Promise.all([
    collection
      .aggregate<{ _id: string; n: number }>([
        { $match: PAID_AND_VISIBLE },
        { $group: { _id: "$status", n: { $sum: 1 } } },
      ])
      .toArray(),
    collection.countDocuments({ hidden: true }),
    collection.countDocuments({
      hidden: { $ne: true },
      status: AWAITING_PAYMENT,
    }),
  ]);

  const counts: Record<string, number> = {
    All: 0,
    Hidden: hidden,
    [AWAITING_PAYMENT]: awaiting,
  };
  for (const status of ORDER_STATUSES) counts[status] = 0;

  for (const row of visible) {
    counts[row._id ?? "Pending"] = row.n;
    counts.All += row.n;
  }

  return counts;
}

export async function getOrder(orderId: string): Promise<Order | null> {
  let id: ObjectId;
  try {
    id = new ObjectId(orderId);
  } catch {
    return null;
  }

  const document = await (await orders()).findOne({ _id: id });
  return document ? toOrder(document) : null;
}

/**
 * Move an order to a new status, and say whether that was a real change.
 *
 * The caller emails the customer, so "already Delivered, set to Delivered
 * again" has to be distinguishable from a genuine move. Without that, a
 * mis-click in the back office sends somebody a second delivery notice.
 *
 * The updated order comes back with it, saving the caller a second read to
 * build the email it is about to send.
 */
export async function setStatus(
  orderId: string,
  status: OrderStatus,
): Promise<{ changed: boolean; order: Order | null }> {
  const collection = await orders();
  const id = new ObjectId(orderId);
  const now = new Date();

  /*
    Only a real move is written to the history and restarts the four-day
    clock: re-selecting "On Their Way" by mistake must not push the automatic
    "Delivered" back by four days.
  */
  const moved = await collection.findOneAndUpdate(
    { _id: id, status: { $ne: status } },
    {
      $set: {
        status,
        updatedAt: now,
        ...(status === "On Their Way" ? { onTheWayAt: now } : {}),
        ...(status === "Delivered" ? { deliveredAt: now } : {}),
      },
      $push: { statusHistory: { status, at: now, by: "admin" as const } },
    },
    { returnDocument: "after" },
  );
  if (moved) return { changed: true, order: toOrder(moved) };

  const current = await collection.findOne({ _id: id });
  return { changed: false, order: current ? toOrder(current) : null };
}

/** Hide or restore an order. The document itself is never removed. */
export async function setHidden(
  orderId: string,
  hidden: boolean,
): Promise<void> {
  await (
    await orders()
  ).updateOne(
    { _id: new ObjectId(orderId) },
    hidden
      ? { $set: { hidden: true, hiddenAt: new Date() } }
      : { $set: { hidden: false }, $unset: { hiddenAt: "" } },
  );
}

/**
 * Everything the dashboard shows, worked out in one pass.
 *
 * Thirty-five orders is nothing to a database, so this reads them and counts
 * here rather than running six aggregations. If the yard ever has fifty
 * thousand, this is the function to push into the database, and the shape it
 * returns will not have to change.
 */
export async function summarise(): Promise<OrderSummary> {
  const documents = await (
    await orders()
  )
    // Unpaid checkouts are not orders yet: counting them put money that was
    // never taken into the revenue figures.
    .find(PAID_AND_VISIBLE)
    .toArray();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const countByStatus: Record<string, number> = {};
  const revenueByStatusCents: Record<string, number> = {};
  const monthlyRevenueCents = Array<number>(12).fill(0);
  const perDayCounts = new Map<string, number>();

  let todayCount = 0;
  let todayRevenueCents = 0;
  let revenueCents = 0;
  let needsAction = 0;

  const thisYear = new Date().getFullYear();

  for (const document of documents) {
    const status = document.status ?? "Pending";
    const cents = Math.round(Number(document.amount ?? 0) * 100);
    const placed = document.createdAt;

    countByStatus[status] = (countByStatus[status] ?? 0) + 1;
    revenueByStatusCents[status] = (revenueByStatusCents[status] ?? 0) + cents;
    revenueCents += cents;

    if (NEEDS_ACTION.includes(status as OrderStatus)) needsAction += 1;

    if (placed) {
      if (placed >= startOfToday) {
        todayCount += 1;
        todayRevenueCents += cents;
      }
      if (placed.getFullYear() === thisYear) {
        monthlyRevenueCents[placed.getMonth()] += cents;
      }

      const day = placed.toISOString().slice(0, 10);
      perDayCounts.set(day, (perDayCounts.get(day) ?? 0) + 1);
    }
  }

  const perDay = [...perDayCounts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30)
    .map(([date, count]) => ({ date, count }));

  return {
    todayCount,
    todayRevenueCents,
    totalCount: documents.length,
    averageOrderCents:
      documents.length === 0 ? 0 : Math.round(revenueCents / documents.length),
    needsAction,
    delivered: countByStatus.Delivered ?? 0,
    revenueCents,
    countByStatus,
    revenueByStatusCents,
    monthlyRevenueCents,
    perDay,
  };
}

/**
 * Record an order before it is paid for.
 *
 * Written first, marked paid later by the webhook. The current site does the
 * opposite: the browser confirms the payment itself and then posts the order,
 * so an order can be recorded that was never paid for, and a payment can
 * succeed while the order explaining it is never written at all.
 */
export async function createPending(order: {
  userId: string | null;
  items: OrderItemDocument[];
  amountCents: number;
  customer: Order["customer"];
  notes?: string;
  pickup: boolean;
  paymentIntentId: string;
}): Promise<string> {
  const id = new ObjectId();

  await (
    await orders()
  ).insertOne({
    _id: id,
    user: order.userId ? new ObjectId(order.userId) : new ObjectId(),
    items: order.items,
    amount: order.amountCents / 100,
    address: order.customer.address,
    // Left off when blank, so an order only carries what was actually given.
    ...(order.customer.address2 ? { address2: order.customer.address2 } : {}),
    ...(order.customer.company ? { company: order.customer.company } : {}),
    ...(order.customer.state ? { state: order.customer.state } : {}),
    ...(order.notes ? { notes: order.notes } : {}),
    city: order.customer.city,
    zipcode: order.customer.zipcode,
    phone: order.customer.phone,
    email: order.customer.email,
    name: order.customer.name,
    paymentMethod: "Stripe",
    pickup: order.pickup,
    status: "Awaiting payment",
    paymentIntentId: order.paymentIntentId,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as OrderDocument & { paymentIntentId: string });

  return id.toString();
}

/**
 * Mark an order paid.
 *
 * Keyed on the payment rather than the order id, because the webhook is told
 * about a payment and has to find the order it belongs to. Idempotent: Stripe
 * retries anything it did not get a clean answer to, and the same payment
 * arriving twice must not produce two paid orders.
 */
export async function markPaid(
  paymentIntentId: string,
  /** Whether this order is also owed to the supplier's system. */
  { sendToSupplier = false }: { sendToSupplier?: boolean } = {},
): Promise<boolean> {
  const emailsPending: OrderEmail[] = ["sales", "customer"];
  const supplierOrder: SupplierOrderState = {
    state: "pending",
    attempts: 0,
    updatedAt: new Date(),
  };
  const result = await (
    await orders()
  ).updateOne(
    { paymentIntentId, status: "Awaiting payment" } as Record<string, unknown>,
    {
      $set: {
        status: "Pending",
        paidAt: new Date(),
        updatedAt: new Date(),
        // In the same write as the status, so there is no moment where the
        // order is paid but nothing records that its emails are owed.
        emailsPending,
        // Likewise for the supplier: owed from the moment the order is paid.
        ...(sendToSupplier ? { supplierOrder } : {}),
      },
    },
  );

  return result.modifiedCount === 1;
}

/** Where an order stands with the supplier's system, if it is owed there. */
export async function supplierOrderState(
  paymentIntentId: string,
): Promise<SupplierOrderState | null> {
  const document = await (
    await orders()
  ).findOne({ paymentIntentId } as Record<string, unknown>, {
    projection: { supplierOrder: 1 },
  });

  return document?.supplierOrder ?? null;
}

/** Record the result of trying to send an order to the supplier. */
export async function recordSupplierOrder(
  paymentIntentId: string,
  update: Pick<SupplierOrderState, "state" | "attempts" | "message">,
): Promise<void> {
  await (
    await orders()
  ).updateOne({ paymentIntentId } as Record<string, unknown>, {
    $set: { supplierOrder: { ...update, updatedAt: new Date() } },
  });
}

/** Which of an order's payment emails have not gone out yet. */
export async function emailsOwed(
  paymentIntentId: string,
): Promise<OrderEmail[]> {
  const document = await (
    await orders()
  ).findOne({ paymentIntentId } as Record<string, unknown>, {
    projection: { emailsPending: 1 },
  });

  return document?.emailsPending ?? [];
}

/** Record that one of an order's payment emails has been delivered. */
export async function markEmailSent(
  paymentIntentId: string,
  email: OrderEmail,
): Promise<void> {
  await (
    await orders()
  ).updateOne({ paymentIntentId } as Record<string, unknown>, {
    $pull: { emailsPending: email },
  });
}

/** Find an order by its payment, for the page a customer lands on afterwards. */
export async function findByPayment(
  paymentIntentId: string,
): Promise<Order | null> {
  const document = await (
    await orders()
  ).findOne({
    paymentIntentId,
  } as Record<string, unknown>);

  return document ? toOrder(document) : null;
}

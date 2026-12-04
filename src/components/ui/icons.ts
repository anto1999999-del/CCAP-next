import {
  Armchair,
  Car,
  CurrencyDollar,
  Engine,
  GearSix,
  Handshake,
  Lightning,
  Package,
  Recycle,
  ShieldCheck,
  Snowflake,
  SteeringWheel,
  Timer,
  Truck,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";

/**
 * The drawn icons for the site's recurring things, in one place.
 *
 * The content data still carries an emoji per card (About and older pages
 * were built on them), and emoji render differently on every phone. These
 * maps replace them by key, so the data stays as it is and a category or card
 * shows the same drawing on every page.
 */

/** Part categories, by slug. */
export const CATEGORY_ICONS: Record<string, Icon> = {
  engines: Engine,
  gearboxes: GearSix,
  "body-panels": Car,
  electrical: Lightning,
  suspension: SteeringWheel,
  cooling: Snowflake,
  interior: Armchair,
};

/** "What We Supply" cards, by title. */
export const SUPPLY_ICONS: Record<string, Icon> = {
  "Used Engines": Engine,
  "Gearboxes & Driveline": GearSix,
  "Panels & Body Parts": Car,
  "Electrical Components": Lightning,
  "Suspension & Steering": SteeringWheel,
  // About's name for the same card.
  "Mechanical Components": SteeringWheel,
  "Australia-Wide Delivery": Truck,
  "Trade & Workshop Supply": Handshake,
  "Supply & Fit Available": Wrench,
};

/** "Why Choose a Used Auto Part?" cards, by title. */
export const BENEFIT_ICONS: Record<string, Icon> = {
  "Save Up to 70% vs New": CurrencyDollar,
  "Sell Your Unwanted Vehicle": Car,
  "Faster Turnaround": Timer,
};

/** "Why Customers Choose" reasons, by title. */
export const REASON_ICONS: Record<string, Icon> = {
  "Fast Dispatch & Freight Nationwide": Truck,
  "Large Stock of Used Auto Parts": Package,
  "Reputable Car Wreckers NSW": Recycle,
  "Warranty on Major Components": ShieldCheck,
};

/** For a key the maps do not know, so a new card still gets an icon. */
export const FALLBACK_ICON: Icon = Wrench;

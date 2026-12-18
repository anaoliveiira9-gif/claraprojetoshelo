import type { ReactNode } from "react";
import type { Metadata } from "next";

// The checkout page itself is a client component, so its tab title lives here.
export const metadata: Metadata = {
  title: "Checkout — ÉTÉR",
};

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return children;
}

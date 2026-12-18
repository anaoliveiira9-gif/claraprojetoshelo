"use client";

import type { ReactNode } from "react";
import { useSiteContent } from "@/components/site-content-provider";
import { cn } from "@/lib/utils";

/**
 * Renders a real mailto:/wa.me link once the admin panel has set an
 * e-mail / WhatsApp number (see `src/lib/site-content.ts`); until then,
 * renders the same visual treatment as a disabled, clearly-not-yet-active
 * control instead of a fabricated number or address.
 */

export function EmailLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const { contact } = useSiteContent();
  if (!contact.email) {
    return (
      <span
        aria-disabled="true"
        title="E-mail em configuração"
        className={cn(className, "cursor-not-allowed opacity-40")}
      >
        {children}
      </span>
    );
  }
  return (
    <a href={`mailto:${contact.email}`} data-cursor-hover className={className}>
      {children}
    </a>
  );
}

const WHATSAPP_GREETING = "Olá! Vim pelo site da ALUMNA e gostaria de conversar sobre um projeto.";

export function WhatsappLink({
  className,
  children,
  message = WHATSAPP_GREETING,
}: {
  className?: string;
  children: ReactNode;
  /** Pre-filled text for the chat (defaults to a short greeting). */
  message?: string;
}) {
  const { contact } = useSiteContent();
  // wa.me only accepts bare digits — strip the "+55 (11) 9…" formatting
  // people naturally type into the admin field.
  let whatsappDigits = contact.whatsappNumber?.replace(/\D/g, "") ?? "";
  // A Brazilian number typed without the country code (DDD + 8–9 digits)
  // would open a chat with the wrong country — prefix 55.
  if (whatsappDigits.length === 10 || whatsappDigits.length === 11) {
    whatsappDigits = `55${whatsappDigits}`;
  }
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`
    : null;
  if (!whatsappUrl) {
    return (
      <span
        aria-disabled="true"
        title="WhatsApp em configuração"
        className={cn(className, "cursor-not-allowed opacity-40")}
      >
        {children}
      </span>
    );
  }
  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor-hover
      className={className}
    >
      {children}
    </a>
  );
}

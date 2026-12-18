"use server";

import { saveLead, type LeadSource } from "@/lib/leads";

export interface LeadSubmission {
  source: LeadSource;
  name: string;
  email: string;
  company?: string;
  whatsapp?: string;
  message?: string;
  summary?: string[];
  estimate?: string | null;
  /** Honeypot — real visitors never see or fill this field. */
  website?: string;
}

export type LeadResult = { ok: true } | { ok: false; error: string };

/** Server Actions are public endpoints: cap and clean everything. */
function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function submitLead(input: LeadSubmission): Promise<LeadResult> {
  if (clean(input.website, 200)) return { ok: true }; // bot — drop silently

  const source: LeadSource = input.source === "orcamento" ? "orcamento" : "start-a-project";
  const name = clean(input.name, 120);
  const email = clean(input.email, 200);
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
    return { ok: false, error: "Informe nome e um e-mail válido." };
  }

  try {
    await saveLead({
      id: crypto.randomUUID().slice(0, 8),
      source,
      receivedAt: new Date().toISOString(),
      name,
      email,
      company: clean(input.company, 160),
      whatsapp: clean(input.whatsapp, 40),
      message: clean(input.message, 4000),
      summary: Array.isArray(input.summary)
        ? input.summary.slice(0, 20).map((line) => clean(line, 300)).filter(Boolean)
        : [],
      estimate: clean(input.estimate, 200) || null,
    });
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Não conseguimos registrar agora. Envie pelo WhatsApp abaixo — chega direto para nós.",
    };
  }
}

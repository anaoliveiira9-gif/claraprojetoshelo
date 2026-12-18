import { submitLead, type LeadResult } from "@/lib/lead-actions";

export interface BriefingInput {
  name: string;
  email: string;
  company: string;
  message: string;
}

/** Stores the /orcamento briefing as a lead (see /admin/leads). */
export async function submitBriefing(
  input: BriefingInput,
  context: { summary: string[]; estimate: string | null }
): Promise<LeadResult> {
  return submitLead({
    source: "orcamento",
    name: input.name,
    email: input.email,
    company: input.company,
    message: input.message,
    summary: context.summary,
    estimate: context.estimate,
  });
}

/** Ready-to-send WhatsApp text with the briefing. */
export function briefingWhatsappMessage(
  input: BriefingInput,
  context: { summary: string[]; estimate: string | null }
): string {
  return [
    `Olá! Sou ${input.name}${input.company ? ` (${input.company})` : ""} e enviei um briefing pelo site da ALUMNA.`,
    "",
    ...context.summary,
    ...(context.estimate ? [`Estimativa: ${context.estimate}`] : []),
    ...(input.message ? ["", input.message] : []),
    "",
    `E-mail: ${input.email}`,
  ].join("\n");
}

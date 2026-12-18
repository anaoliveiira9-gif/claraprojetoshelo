import {
  BUILD_OPTIONS,
  OBJECTIVE_OPTIONS,
  FEATURE_OPTIONS,
  PRIORITY_OPTIONS,
  ADDON_OPTIONS,
  STYLE_OPTIONS,
  computeEstimate,
  formatEstimate,
  type BuildOption,
  type ObjectiveOption,
  type FeatureOption,
  type PriorityOption,
  type AddonOption,
  type StyleOption,
  type EstimateResult,
  type ServiceSlug,
} from "@/lib/pricing";
import { submitLead, type LeadResult } from "@/lib/lead-actions";

export {
  BUILD_OPTIONS,
  OBJECTIVE_OPTIONS,
  FEATURE_OPTIONS,
  PRIORITY_OPTIONS,
  ADDON_OPTIONS,
  STYLE_OPTIONS,
  type BuildOption,
  type ObjectiveOption,
  type FeatureOption,
  type PriorityOption,
  type AddonOption,
  type StyleOption,
};

export interface ProjectSelection {
  builds: BuildOption[];
  objectives: ObjectiveOption[];
  features: FeatureOption[];
  priorities: PriorityOption[];
  addons: AddonOption[];
  style: StyleOption | null;
  /** Present when the visitor arrived from a /servicos/[slug] page. */
  initialService?: ServiceSlug;
}

export interface ContactInfo {
  name: string;
  company: string;
  email: string;
  whatsapp: string;
}

/**
 * Estimativa de investimento — não é orçamento fechado. Combina o
 * preço-base do tipo de projeto com o nível de complexidade sinalizado
 * pelas respostas, descontando o que já é naturalmente esperado do tipo
 * de projeto escolhido. Toda a lógica de preço vive em `@/lib/pricing`;
 * esta função só decide o que perguntar e como resumir a conversa.
 */
export function suggestScope(selection: ProjectSelection): EstimateResult {
  return computeEstimate({
    builds: selection.builds,
    objectives: selection.objectives,
    features: selection.features,
    priorities: selection.priorities,
    addons: selection.addons,
    style: selection.style,
    initialService: selection.initialService,
  });
}

export interface DiagnosticPayload {
  project: ProjectSelection;
  contact: ContactInfo;
  estimate: EstimateResult;
  meta: {
    submittedAt: string;
    source: "start-a-project";
  };
}

export function buildDiagnosticPayload(
  project: ProjectSelection,
  contact: ContactInfo
): DiagnosticPayload {
  return {
    project,
    contact,
    estimate: suggestScope(project),
    meta: {
      submittedAt: new Date().toISOString(),
      source: "start-a-project",
    },
  };
}

/** One line per answered question — used for the stored lead and for the
 * WhatsApp message the visitor can send with their diagnostic. */
export function diagnosticSummary(project: ProjectSelection): string[] {
  const lines: string[] = [];
  const add = (label: string, items: readonly string[]) => {
    if (items.length) lines.push(`${label}: ${items.join(", ")}`);
  };
  add("Projeto", project.builds);
  add("Objetivo", project.objectives);
  add("Recursos", project.features);
  add("Prioridades", project.priorities);
  add("Adicionais", project.addons);
  if (project.style) lines.push(`Estilo: ${project.style}`);
  return lines;
}

/** Ready-to-send WhatsApp text summarizing the diagnostic. */
export function diagnosticWhatsappMessage(payload: DiagnosticPayload): string {
  const { contact } = payload;
  return [
    `Olá! Sou ${contact.name}${contact.company ? ` (${contact.company})` : ""} e acabei de preencher o diagnóstico no site da ALUMNA.`,
    "",
    ...diagnosticSummary(payload.project),
    `Estimativa: ${formatEstimate(payload.estimate)}`,
    "",
    `E-mail: ${contact.email}`,
  ].join("\n");
}

/** Stores the diagnostic as a lead (see /admin/leads). */
export async function submitDiagnostic(payload: DiagnosticPayload): Promise<LeadResult> {
  return submitLead({
    source: "start-a-project",
    name: payload.contact.name,
    email: payload.contact.email,
    company: payload.contact.company,
    whatsapp: payload.contact.whatsapp,
    summary: diagnosticSummary(payload.project),
    estimate: formatEstimate(payload.estimate),
  });
}

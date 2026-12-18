import { get, list, put } from "@vercel/blob";

/**
 * Leads from the public site — the "Começar um projeto" diagnostic and the
 * /orcamento briefing — stored one JSON file per submission in the same
 * private Vercel Blob store as the site content, and listed in /admin/leads.
 */

export type LeadSource = "start-a-project" | "orcamento";

export interface Lead {
  id: string;
  source: LeadSource;
  receivedAt: string;
  name: string;
  email: string;
  company: string;
  whatsapp: string;
  /** Free text from the briefing form. */
  message: string;
  /** Human-readable project summary (type, goals, features…). */
  summary: string[];
  /** Estimate shown to the visitor when they submitted, if any. */
  estimate: string | null;
}

const PREFIX = "alumna/leads/";

export async function saveLead(lead: Lead): Promise<void> {
  await put(`${PREFIX}${lead.receivedAt.replace(/[:.]/g, "-")}-${lead.id}.json`, JSON.stringify(lead), {
    access: "private",
    addRandomSuffix: false,
    contentType: "application/json",
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
}

/** Newest first. Unreadable entries are skipped rather than failing the page. */
export async function listLeads(limit = 200): Promise<Lead[]> {
  const { blobs } = await list({
    prefix: PREFIX,
    limit,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  const leads = await Promise.all(
    blobs.map(async (blob) => {
      try {
        const result = await get(blob.pathname, {
          access: "private",
          useCache: false,
          token: process.env.BLOB_READ_WRITE_TOKEN,
        });
        if (!result || result.statusCode !== 200) return null;
        return JSON.parse(await new Response(result.stream).text()) as Lead;
      } catch {
        return null;
      }
    })
  );
  return leads
    .filter((lead): lead is Lead => lead !== null)
    .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
}

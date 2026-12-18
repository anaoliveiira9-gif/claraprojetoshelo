"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { getSiteContent, saveSiteContent, type SiteContent } from "@/lib/site-content";

export interface SaveState {
  saved?: boolean;
  error?: string;
}

const UNAUTHORIZED: SaveState = {
  error: "Sessão expirada. Entre novamente no painel para salvar.",
};

/**
 * Server Actions are public POST endpoints — the `/admin` proxy only guards
 * page navigations, not a direct action call — so every write re-checks the
 * admin session cookie itself before touching stored content.
 */
async function isAdminSession(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_SESSION_COOKIE)?.value);
}

/**
 * Generic "patch one top-level section, keep the rest" save used by every
 * admin content form. Re-reads current content first so two edits made in
 * different browser tabs don't clobber each other's other sections.
 */
async function patchAndSave<K extends keyof SiteContent>(
  key: K,
  value: SiteContent[K]
): Promise<SaveState> {
  if (!(await isAdminSession())) return UNAUTHORIZED;
  try {
    const current = await getSiteContent();
    const next: SiteContent = { ...current, [key]: value };
    await saveSiteContent(next);
    revalidatePath("/", "layout");
    return { saved: true };
  } catch {
    return { error: "Não foi possível salvar. Tente novamente." };
  }
}

export async function saveBrandAndContact(
  brand: SiteContent["brand"],
  contact: SiteContent["contact"]
): Promise<SaveState> {
  if (!(await isAdminSession())) return UNAUTHORIZED;
  try {
    const current = await getSiteContent();
    const next: SiteContent = { ...current, brand, contact };
    await saveSiteContent(next);
    revalidatePath("/", "layout");
    return { saved: true };
  } catch {
    return { error: "Não foi possível salvar. Tente novamente." };
  }
}

export async function saveTypography(
  typography: SiteContent["typography"]
): Promise<SaveState> {
  return patchAndSave("typography", typography);
}

export async function saveHero(hero: SiteContent["hero"]): Promise<SaveState> {
  return patchAndSave("hero", hero);
}

export async function saveLabsSection(
  labsSection: SiteContent["labsSection"]
): Promise<SaveState> {
  return patchAndSave("labsSection", labsSection);
}

export async function saveHowWeWork(
  howWeWork: SiteContent["howWeWork"]
): Promise<SaveState> {
  return patchAndSave("howWeWork", howWeWork);
}

export async function saveServicesSection(
  servicesSection: SiteContent["servicesSection"]
): Promise<SaveState> {
  return patchAndSave("servicesSection", servicesSection);
}

export async function saveStudio(studio: SiteContent["studio"]): Promise<SaveState> {
  return patchAndSave("studio", studio);
}

export async function saveFaq(faq: SiteContent["faq"]): Promise<SaveState> {
  return patchAndSave("faq", faq);
}

export async function saveFinalCta(
  finalCta: SiteContent["finalCta"]
): Promise<SaveState> {
  return patchAndSave("finalCta", finalCta);
}

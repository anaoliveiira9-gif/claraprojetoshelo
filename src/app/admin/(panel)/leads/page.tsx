import { listLeads, type Lead } from "@/lib/leads";

// Leads change on every submission — always read fresh.
export const dynamic = "force-dynamic";

const SOURCE_LABEL: Record<Lead["source"], string> = {
  "start-a-project": "Começar um projeto",
  orcamento: "Briefing do orçamento",
};

function whatsappHref(raw: string) {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) digits = `55${digits}`;
  return digits.length >= 12 ? `https://wa.me/${digits}` : null;
}

export default async function AdminLeadsPage() {
  let leads: Lead[] = [];
  let loadError = false;
  try {
    leads = await listLeads();
  } catch {
    loadError = true;
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold uppercase tracking-tight">
        Leads
      </h1>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-paper-dim">
        Contatos recebidos pelo configurador (&ldquo;Começar um
        Projeto&rdquo;) e pelo briefing do orçamento, do mais recente para
        o mais antigo.
      </p>

      {loadError ? (
        <p role="alert" className="mt-10 border border-line p-10 text-sm text-red-400">
          Não foi possível carregar os leads agora. Recarregue a página em
          instantes.
        </p>
      ) : leads.length === 0 ? (
        <div className="mt-10 border border-line p-10 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            Nenhum lead ainda
          </p>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-paper-dim">
            Assim que alguém enviar o diagnóstico ou o briefing pelo site,
            o contato aparece aqui.
          </p>
        </div>
      ) : (
        <ul className="mt-10 flex flex-col gap-4">
          {leads.map((lead) => {
            const wa = lead.whatsapp ? whatsappHref(lead.whatsapp) : null;
            return (
              <li key={lead.id} className="border border-line p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <p className="font-display text-lg font-semibold">
                    {lead.name}
                    {lead.company && (
                      <span className="font-sans text-sm font-normal text-paper-dim">
                        {" "}· {lead.company}
                      </span>
                    )}
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
                    {SOURCE_LABEL[lead.source]} ·{" "}
                    {new Date(lead.receivedAt).toLocaleString("pt-BR", {
                      timeZone: "America/Sao_Paulo",
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  <a href={`mailto:${lead.email}`} className="text-accent underline-offset-4 hover:underline">
                    {lead.email}
                  </a>
                  {lead.whatsapp &&
                    (wa ? (
                      <a href={wa} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-4 hover:underline">
                        WhatsApp {lead.whatsapp}
                      </a>
                    ) : (
                      <span className="text-paper-dim">WhatsApp {lead.whatsapp}</span>
                    ))}
                </div>

                {lead.summary.length > 0 && (
                  <ul className="mt-4 flex flex-col gap-1 text-sm text-paper-dim">
                    {lead.summary.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                )}
                {lead.estimate && (
                  <p className="mt-3 text-sm">
                    <span className="text-paper-faint">Estimativa mostrada: </span>
                    {lead.estimate}
                  </p>
                )}
                {lead.message && (
                  <p className="mt-4 whitespace-pre-line border-l border-line pl-4 text-sm leading-relaxed text-paper-dim">
                    {lead.message}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

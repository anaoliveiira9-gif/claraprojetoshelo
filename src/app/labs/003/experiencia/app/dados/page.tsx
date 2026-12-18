import { DataTable } from "@/components/labs/003/data-table";

export default async function OrbitDadosPage({
  searchParams,
}: PageProps<"/labs/003/experiencia/app/dados">) {
  const params = await searchParams;
  // Set by the topbar search, which lands here with the term pre-applied.
  const q = typeof params.q === "string" ? params.q : "";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--orbit-ink)]">Dados</h1>
        <p className="mt-1 text-sm text-[var(--orbit-secondary)]">
          Processos operacionais em andamento em todas as áreas.
        </p>
      </div>

      <DataTable key={q} initialQuery={q} />
    </div>
  );
}

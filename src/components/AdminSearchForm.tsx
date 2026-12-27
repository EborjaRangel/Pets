export function AdminSearchForm({ query }: { query: string }) {
  return (
    <form action="/panel" method="get" className="card p-4 mt-6">
      <h2 className="font-semibold">Búsqueda</h2>
      <p className="text-sm text-ink-secondary mt-1">
        Busca por nombre de usuario, nombre de mascota o folio, por ejemplo COY-P-4050339749.
      </p>
      <div className="mt-3 flex flex-col sm:flex-row gap-2">
        <label className="text-sm flex-1 min-w-0">
          Nombre de usuario, mascota o folio
          <input
            className="field mt-1"
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Ana Ramírez, Canela o COY-P-4050339749"
          />
        </label>
        <button className="btn-primary sm:self-end" type="submit">
          Buscar
        </button>
      </div>
    </form>
  );
}

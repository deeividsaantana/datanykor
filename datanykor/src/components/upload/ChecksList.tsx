const CHECKS = [
  ["Colunas vazias", "A coluna existe, mas nenhuma linha tem valor."],
  ["Linhas repetidas", "Cópias exatas que alteram somas e contagens."],
  ["Nulos escritos como texto", "NULL, N/A ou NaN no lugar de uma célula vazia."],
  ["Valores de outro tipo", "Uma data errada no meio das datas, um texto entre números."],
  ["Grafias diferentes", "São Paulo e são paulo contados como duas cidades."],
  ["Espaços sobrando", "Espaços no começo ou no fim que atrapalham buscas."],
] as const;

export function ChecksList() {
  return (
    <section
      aria-labelledby="checks-title"
      className="grid gap-x-14 gap-y-6 md:grid-cols-[16rem_minmax(0,1fr)]"
    >
      <h3 id="checks-title" className="text-2xl font-semibold tracking-tight">
        O que a análise procura
      </h3>
      <dl className="grid gap-x-12 sm:grid-cols-2">
        {CHECKS.map(([name, description]) => (
          <div key={name} className="border-line border-t py-4">
            <dt className="font-semibold">{name}</dt>
            <dd className="text-soft">{description}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

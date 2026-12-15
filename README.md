# DataNykor

Verifica se um arquivo CSV tem colunas vazias, linhas repetidas ou valores fora do padrão. Tudo roda no navegador: o arquivo não é enviado para nenhum servidor.

**Testar:** https://datanykor.vercel.app (tem um arquivo de exemplo na página)

![Resultado da análise do arquivo de exemplo](docs/tela.png)

## Por que fiz

Um CSV com erro quase nunca avisa: a planilha abre normalmente e o problema só aparece depois, quando a soma não bate ou o filtro esconde metade dos registros. Fiz o DataNykor para encontrar esses erros antes, e para praticar React e TypeScript em um problema concreto.

Escolhi rodar tudo no navegador porque planilhas costumam ter nome, e-mail e telefone de outras pessoas. Assim ninguém precisa enviar esses dados para testar.

## O que ele verifica

- colunas vazias e células sem valor
- textos como `NULL` e `N/A` usados no lugar do valor
- linhas repetidas
- valores que não seguem o tipo da coluna (número, data, e-mail, telefone)
- maiúsculas e minúsculas misturadas e espaços sobrando

No fim ele dá uma nota de 0 a 100 e mostra como chegou nela. O relatório pode ser baixado em Markdown, CSV ou JSON.

## Como rodar

Precisa do Node 22.13 ou mais novo.

```bash
cd datanykor
npm ci
npm run dev
```

Antes de abrir um PR:

```bash
npm run verify     # tipos, lint, testes e build
npm run test:e2e   # precisa de: npx playwright install chromium
```

## Feito com

React, TypeScript, Vite, Tailwind CSS, PapaParse, Zod e Recharts. Testes com Vitest e Playwright.

As decisões do projeto estão em [docs/como-funciona.md](docs/como-funciona.md).

## Limitações

- Arquivos de até 25 MB.
- O tipo da coluna é deduzido pelos valores, então colunas muito misturadas podem ser classificadas errado.
- Ele aponta os problemas, mas não corrige o arquivo.

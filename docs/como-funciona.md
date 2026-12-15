# Como funciona

## Caminho do arquivo

1. A página lê o CSV na memória do navegador.
2. Um Web Worker faz a leitura e a análise, para a tela não travar com arquivos grandes.
3. A página recebe o resultado e mostra a nota, os problemas e o perfil de cada coluna.

| Pasta em `datanykor/src` | O que tem |
| :--- | :--- |
| `core/` | leitura do CSV, tipos, duplicatas e estatísticas |
| `quality/` | regras e cálculo da nota |
| `workers/` | execução da análise fora da tela principal |
| `exports/` | relatórios em Markdown, CSV e JSON |
| `components/`, `app/` | interface |

`core/` e `quality/` não dependem do React, então dá para testar as regras sem abrir a interface.

## A nota

É uma média com pesos: completude 35%, validade 30%, unicidade 20% e consistência 15%. A tela sempre mostra as quatro partes.

## Por que não tem servidor

CSVs costumam ter dados de clientes ou financeiros. Sem servidor, não há para onde o arquivo vazar. Três coisas protegem isso:

- a política de segurança em `vercel.json` (`connect-src 'none'`) bloqueia `fetch`, XHR e WebSocket no site publicado
- `npm run check:privacy` falha se aparecer código de rede nos módulos que leem os dados
- o teste E2E falha se a página fizer uma requisição externa durante a análise

## Cuidados com o conteúdo do CSV

- Células que começam com `=`, `+`, `-` ou `@` recebem um apóstrofo no CSV exportado. Sem isso, o Excel poderia executá-las como fórmula.
- O conteúdo das células é mostrado sempre como texto, nunca como HTML.
- Nada é salvo no navegador nem escrito no console.

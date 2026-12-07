This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Publicação no GitHub Pages

Em **Settings → Pages**, escolha **GitHub Actions**. Em **Settings → Secrets and
variables → Actions**, defina `CATALOG_SOURCE_URI` com a URI do banco atual,
incluindo o nome do banco. A credencial precisa apenas de leitura nas coleções
do catálogo e o runner precisa conseguir se conectar. Para usar o subdomínio
existente, configure-o em Pages antes de alterar o DNS. O workflow também aceita
a URL padrão do projeto e calcula o prefixo de caminhos a partir do Pages.

A cada push em main, às segundas-feiras ou por execução manual, o workflow
atualiza o genshin-db dentro da faixa de versão do projeto e popula um MongoDB
temporário. Em seguida importa o catálogo existente, que tem prioridade sobre os
registros gerados com o mesmo slug, sincroniza imagens e vídeos e busca guias
KQM. Apenas o banco temporário recebe escritas. Cada deploy reconstrói os dados
e as mídias a partir das fontes. A validação de pull requests usa o dataset do
lockfile e dispensa credenciais de produção.

Com Node 24, Bash, rsync, dependências instaladas e um banco populado em
`MONGODB_URI`, execute `npm run build:pages` para gerar `out/`. A exportação
verifica o sitemap, as fichas das seis coleções e o limite de 900 MB antes da
publicação. O painel e as APIs continuam acessíveis com `npm run dev`.

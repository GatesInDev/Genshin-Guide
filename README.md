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

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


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

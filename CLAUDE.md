@AGENTS.md

# Genshin Guide — Contexto do Projeto

## Visão Geral
Fan guide bilíngue (PT/EN) para Genshin Impact. Banco de dados de personagens, armas, artefatos, materiais, inimigos e domínios. Inclui builds, tier list e painel de admin para gestão de conteúdo.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · MongoDB Atlas (Mongoose) · GitHub Pages

## Estrutura de Diretórios

```
app/                   # Next.js App Router
  page.tsx             # Home
  layout.tsx           # Root layout — envolve com LanguageProvider
  globals.css
  about/               # Sobre o projeto
  characters/
    page.tsx           # Lista (Server Component)
    CharactersClient.tsx   # Filtros no cliente
    [slug]/
      page.tsx         # Detalhe do personagem (Server Component)
      CharacterPageClient.tsx
  weapons/page.tsx
  artifacts/page.tsx
  items/page.tsx
  tier-list/page.tsx
  admin/
    page.tsx
    AdminPanel.tsx     # CRUD completo (Client Component)
  api/
    characters/        # GET list · POST create
    characters/[slug]/ # GET · PUT · DELETE
    weapons/           # idem
    artifacts/         # idem
    items/             # idem
    mobs/              # idem
    domains/           # idem
    translations/      # GET · POST · DELETE (i18n)
    admin/check/       # Verifica credencial de admin

lib/
  constants.ts         # Enums partilhados (server + client)
  db.ts                # Conexão MongoDB em cache (global)
  i18n.ts              # withTranslation / getTranslationFields / upsertTranslation
  LanguageContext.tsx  # Context React para lang ('pt' | 'en')
  models/
    Character.ts       # Modelo mais complexo — builds, talents, materiais
    Weapon.ts
    Artifact.ts
    Item.ts
    Mob.ts
    Domain.ts
    Translation.ts     # Armazena campos traduzidos por (entityType, slug, locale)

components/
  CharacterCard/
  Footer/
  Icons/
  ItemChip/
  NavBar/              # Inclui toggle de idioma
  WeaponChip/
```

## Modelos de Dados

### Character
`slug · name · element · weaponType · rarity · region · thumbnail · splashArt · description · constellation · statTable · base/max stats · ascensionStat · talents[] · builds[] · ascensionMaterials[] · talentMaterials[] · tier`

**Build:** `name · priority · artifacts[] · weapons[] · mainStats{sands,goblet,circlet} · substats[] · teamComp[] · notes · talentPriority[] · talentLevels{normal,skill,burst}`

### Weapon
`slug · name · type · rarity · baseAtk · maxAtk · subStat · passive · ascensionMaterials[]`

### Artifact
`slug · name · domain · set2Bonus · set4Bonus`

### Item (Material)
`slug · name · type(common|elite|local|boss|weekly|gem|book) · rarity · droppedBy[] · domainSlugs[]`

### Mob
`slug · name · type · region · description`

### Domain
`slug · name · types[] · drops[] · unlockLevels[]`

### Translation
`entityType · slug · locale · fields(Mixed)` — índice composto único em `(entityType, slug, locale)`

## API

Todas as rotas de escrita exigem o header `x-admin-secret` igual à env `ADMIN_SECRET`.
Rotas de leitura são públicas.
Slugs são gerados automaticamente (lowercase + hyphens) quando não fornecidos.

## i18n

- Idiomas: `'en'` (padrão/fallback) e `'pt'`
- Server: `withTranslation(entity, entityType, locale)` — mescla campos traduzidos sobre a entidade
- Client: `LanguageContext` — `t(pt, en)` seleciona string pelo idioma atual
- Traduções salvas na collection `translations` com `upsertTranslation()`

## Variáveis de Ambiente (`.env.local`)

```
MONGODB_URI=          # URI do MongoDB Atlas
ADMIN_SECRET=         # Header para operações de admin
NEXTAUTH_SECRET=      # Segredo NextAuth
NEXTAUTH_URL=         # URL base (ex: http://localhost:3000)
```

## Dev Workflow

```bash
npm run dev    # servidor local em :3000
npm run build  # build de produção
npm start      # servir build de produção
```

## Changelog

**Regra obrigatória:** sempre que uma sessão entregar mudanças notáveis para o usuário (novas funcionalidades, melhorias visíveis, correções importantes), adicionar um novo entry em `lib/changelog.ts` **antes de commitar**. O entry deve:

- Ter versão incrementada em relação ao topo atual (`CHANGELOG[0].version`).
- Usar a data real do dia (`YYYY-MM-DD`).
- Incluir todos os tópicos relevantes com `type: 'new' | 'improved' | 'fixed'`.
- Ter todas as 4 línguas preenchidas (`en`, `pt`, `ja`, `zh`) usando a função `m()`.

O modal de onboarding (`ChangelogModal`) lê este arquivo e exibe automaticamente as novidades ao usuário na próxima visita.

## Padrões e Convenções

- **Server Components** fazem fetch direto via Mongoose e serializam para JSON antes de passar ao cliente.
- **Client Components** recebem props serializadas e podem buscar dados adicionais via `/api/*`.
- Não usar `mongoose.connect()` direto — usar sempre `connectDB()` de `lib/db.ts`.
- Constantes compartilhadas (server + client) ficam em `lib/constants.ts`. Não importar modelos Mongoose em Client Components.
- Slugs são o identificador primário em URLs e referências cruzadas entre modelos.
- O painel admin (`AdminPanel.tsx`) é client-side; toda mutação vai via fetch para os endpoints `/api/*`.
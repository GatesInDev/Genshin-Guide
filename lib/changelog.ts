import type { LangMap } from './uiStrings'

export type ChangeType = 'new' | 'improved' | 'fixed'

export interface ChangelogChange {
  type: ChangeType
  text: LangMap
}

export interface ChangelogEntry {
  version: string
  date: string // ISO date
  title: LangMap
  changes: ChangelogChange[]
}

function m(en: string, pt: string, ja: string, zh: string): LangMap {
  return { en, pt, ja, zh }
}

// Sorted newest-first. Bump version here whenever you ship a notable update.
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.2',
    date: '2026-05-03',
    title: m('Performance & Loading', 'Performance & Carregamento', 'パフォーマンス改善', '性能优化'),
    changes: [
      {
        type: 'improved',
        text: m(
          'Character, weapon, and item pages now load significantly faster — shared data is cached and most pages are pre-built at deploy time.',
          'Páginas de personagem, arma e item carregam muito mais rápido — dados compartilhados são cacheados e a maioria das páginas é pré-construída no deploy.',
          'キャラクター・武器・アイテムページの読み込みが大幅に高速化しました。共有データをキャッシュし、ほとんどのページをデプロイ時に事前生成しています。',
          '角色、武器和物品页面加载速度大幅提升——共享数据已缓存，大多数页面在部署时预先生成。',
        ),
      },
      {
        type: 'new',
        text: m(
          'Shimmer skeleton screens now appear instantly while pages load, eliminating blank screens.',
          'Telas de skeleton aparecem instantaneamente durante o carregamento, eliminando telas em branco.',
          'ページ読み込み中にシマーのスケルトン画面が即座に表示され、白い画面がなくなりました。',
          '页面加载时即时显示骨架屏，消除了空白页面现象。',
        ),
      },
    ],
  },
  {
    version: '1.1',
    date: '2026-05-02',
    title: m('Mobile Experience', 'Experiência Mobile', 'モバイル体験', '移动端体验'),
    changes: [
      {
        type: 'improved',
        text: m(
          'Character detail page now shows the splash art as a full-bleed hero background on mobile.',
          'A página de detalhes do personagem agora exibe a splash art como fundo completo no mobile.',
          'キャラクター詳細ページのスプラッシュアートがモバイルでフル幅のヒーロー背景として表示されるようになりました。',
          '角色详情页现在在移动端以全出血方式显示立绘作为英雄背景。',
        ),
      },
      {
        type: 'improved',
        text: m(
          'Tab bar on character pages now scrolls horizontally on narrow screens with a fade hint.',
          'A barra de abas em páginas de personagem agora rola horizontalmente em telas pequenas com indicador visual.',
          'キャラクターページのタブバーが狭い画面で横スクロールするようになり、フェードヒントが表示されます。',
          '角色页面的标签栏现在在窄屏上支持横向滚动，并带有渐变提示。',
        ),
      },
      {
        type: 'fixed',
        text: m(
          'Fixed element filter chips overflowing on small screens.',
          'Corrigido overflow dos chips de filtro de elemento em telas pequenas.',
          '小さい画面で元素フィルターチップがはみ出す問題を修正しました。',
          '修复了小屏幕上元素筛选标签溢出的问题。',
        ),
      },
      {
        type: 'improved',
        text: m(
          'Improved spacing and padding across all pages on mobile.',
          'Melhorado espaçamento e padding em todas as páginas no mobile.',
          '全ページのモバイルでのスペーシングとパディングを改善しました。',
          '改进了移动端所有页面的间距和内边距。',
        ),
      },
    ],
  },
  {
    version: '1.0',
    date: '2026-04-28',
    title: m('Full Rebuild Launch', 'Lançamento do Rebuild', '完全リビルド公開', '完整重建发布'),
    changes: [
      {
        type: 'new',
        text: m(
          'Complete rebuild with Next.js 16, MongoDB Atlas, and multilingual support (EN / PT / 日本語 / 中文).',
          'Rebuild completo com Next.js 16, MongoDB Atlas e suporte multilíngue (EN / PT / 日本語 / 中文).',
          'Next.js 16、MongoDB Atlas、多言語対応（EN / PT / 日本語 / 中文）で完全リビルド。',
          '使用Next.js 16、MongoDB Atlas全面重建，支持多语言（EN / PT / 日本語 / 中文）。',
        ),
      },
      {
        type: 'new',
        text: m(
          'Characters, weapons, artifacts, items, enemies, domains, tier list, and calendar.',
          'Personagens, armas, artefatos, itens, inimigos, domínios, tier list e calendário.',
          'キャラクター、武器、聖遺物、アイテム、敵、秘境、ティアリスト、カレンダーを追加。',
          '新增角色、武器、圣遗物、物品、敌人、秘境、强度榜和日历。',
        ),
      },
      {
        type: 'new',
        text: m(
          'Character builds with recommended artifacts, weapons, main stats and team compositions.',
          'Builds de personagens com artefatos, armas, stats principais e composições de time recomendadas.',
          'おすすめ聖遺物・武器・メインステータス・チーム編成を含むキャラクタービルドを追加。',
          '新增角色配装，包含推荐圣遗物、武器、主属性和队伍阵容。',
        ),
      },
    ],
  },
]

export const LATEST_VERSION = CHANGELOG[0].version
export const STORAGE_KEY = 'teyvat-changelog-seen'

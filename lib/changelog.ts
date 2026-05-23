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
    version: '1.9',
    date: '2026-05-23',
    title: m('Visual Polish', 'Polimento Visual', 'ビジュアル改善', '视觉优化'),
    changes: [
      {
        type: 'improved',
        text: m(
          'Card hover on all list pages (characters, artifacts, items, enemies, domains) now shows a spinning rainbow border instead of a plain color highlight.',
          'O hover dos cards em todas as telas de listagem (personagens, artefatos, itens, inimigos, domínios) agora exibe uma borda arco-íris girando ao invés de um destaque de cor simples.',
          'キャラクター・聖遺物・アイテム・敵・秘境の一覧カードのホバー時に、単色ハイライトではなく虹色回転ボーダーを表示するようになりました。',
          '所有列表页面（角色、圣遗物、材料、敌人、秘境）卡片悬停时，现已改为彩虹旋转边框，替代原来的单色高亮。',
        ),
      },
      {
        type: 'improved',
        text: m(
          'Character gallery hover no longer zooms the image; a subtle border glow and brightness shift now indicate interactivity.',
          'O hover na galeria do personagem não faz mais zoom na imagem; um brilho de borda sutil e mudança de brilho indicam a interatividade.',
          'キャラクターギャラリーのホバーで画像がズームされなくなり、ボーダーグローと明度変化でインタラクションを示すようになりました。',
          '角色图库悬停不再缩放图片，改用微妙的边框光晕和亮度变化来提示可交互性。',
        ),
      },
      {
        type: 'improved',
        text: m(
          'Custom cursor is now rendered with double the pixel density on HiDPI displays, resulting in a sharper appearance without any change in visual size.',
          'O cursor customizado agora é renderizado com o dobro da densidade de pixels em telas HiDPI, resultando em uma aparência mais nítida sem alterar o tamanho visual.',
          'カスタムカーソルがHiDPIディスプレイで2倍のピクセル密度でレンダリングされ、視覚サイズを変えずにより鮮明に表示されるようになりました。',
          '自定义光标现在在高分屏上以双倍像素密度渲染，在不改变视觉大小的情况下呈现更清晰的效果。',
        ),
      },
    ],
  },
  {
    version: '1.8',
    date: '2026-05-23',
    title: m('Build Guide Section', 'Seção de Guia de Build', 'ビルドガイドセクション', '配装攻略区'),
    changes: [
      {
        type: 'new',
        text: m(
          'Builds tab now features an "In-depth Guide" section: rich Markdown content with headings, comparative tables and team composition explanations, sourced from Keqing Mains theorycrafters.',
          'A aba de Builds agora exibe uma seção "Guia Aprofundado": conteúdo Markdown rico com títulos, tabelas comparativas e explicações de composições, com crédito aos theorycrafters do Keqing Mains.',
          'ビルドタブに「詳細ガイド」セクションを追加。Keqing Mainsセオリークラフターが作成した見出し・比較表・編成解説を含む豊富なMarkdownコンテンツを表示。',
          '配装标签页新增"深度攻略"区：支持Markdown格式的标题、对比表格和队伍配置说明，内容来源于Keqing Mains理论研究者。',
        ),
      },
    ],
  },
  {
    version: '1.7',
    date: '2026-05-22',
    title: m('Evolve Calculator', 'Calculadora de Evolução', '育成計算機', '培养计算器'),
    changes: [
      {
        type: 'new',
        text: m(
          'New "Evolve" tab on character pages: select your target ascension phase and talent levels to instantly calculate the total Mora and material cost.',
          'Nova aba "Evoluir" nas páginas de personagens: selecione a fase de ascensão e os níveis de talento desejados para calcular o custo total de Mora e materiais.',
          'キャラクターページに「育成」タブを追加。突破フェーズと天賦レベルを選択すると、モラと素材の合計コストを即座に計算。',
          '角色页面新增「培养」标签：选择目标突破阶段和天赋等级，即时计算摩拉和素材总费用。',
        ),
      },
      {
        type: 'new',
        text: m(
          'Per-skill toggle: enable or disable individual talents from the cost calculation — great for builds where you only want to upgrade 2 of 3 skills.',
          'Toggle por skill: ative ou desative talentos individuais do cálculo de custo — ideal para builds que evoluem apenas 2 de 3 skills.',
          'スキル別トグル：各天賦を個別にコスト計算に含めるか選択できます。2/3天賦だけ育てる場合に便利。',
          '技能单独开关：可单独启用/禁用各天赋的费用计算，适合只升级2个天赋的配装方案。',
        ),
      },
      {
        type: 'new',
        text: m(
          '"Export PDF" generates a formatted A4 checklist with crafting chain equivalents — e.g., 14× Philosophies = 42× Guide = 126× Teachings.',
          '"Exportar PDF" gera uma checklist A4 formatada com equivalências de crafting — ex: 14× Filosofias = 42× Guia = 126× Ensinamentos.',
          '「PDFエクスポート」でA4フォーマットのチェックリストを生成。調合換算も表示（例：哲学×14＝導引×42＝教示×126）。',
          '"导出PDF"生成格式化A4清单，含合成换算（例：14×哲学=42×指引=126×教导）。',
        ),
      },
      {
        type: 'new',
        text: m(
          'Data sync orchestrator (npm run sync) now runs seed → images → skill videos in sequence with per-phase skip flags and safe build protection.',
          'Orquestrador de sincronização (npm run sync) agora executa seed → imagens → vídeos de skill em sequência com flags de skip por fase e proteção de builds.',
          'データ同期オーケストレーター（npm run sync）がseed→画像→スキル動画を順番に実行。フェーズ別スキップフラグとビルド保護機能付き。',
          '数据同步编排器（npm run sync）现按顺序执行seed→图像→技能视频，支持阶段跳过标志和安全构建保护。',
        ),
      },
    ],
  },
  {
    version: '1.6',
    date: '2026-05-19',
    title: m('Skill Preview Tooltips', 'Prévia de Skills em Tooltip', 'スキルプレビュートゥールチップ', '技能预览提示框'),
    changes: [
      {
        type: 'new',
        text: m(
          'Character cards on the characters page now show an animated tooltip on hover that cycles through Normal, Skill, and Burst talent previews — including video clips where available.',
          'Os cards de personagens agora exibem um tooltip animado ao passar o mouse, que alterna entre as prévias dos talentos Normal, Skill e Burst — incluindo vídeos quando disponíveis.',
          'キャラクター一覧のカードにホバー時アニメーションツールチップを追加。通常攻撃・スキル・爆発の各才能プレビューを順に表示します（動画あり）。',
          '角色卡片现在悬停时显示动画提示框，循环展示普攻、元素战技与元素爆发的预览（包含技能视频）。',
        ),
      },
      {
        type: 'improved',
        text: m(
          'Weapon and artifact detail pages now also show the cycling skill tooltip when hovering character chips in the "Used By" / "Recommended For" sections.',
          'As páginas de armas e artefatos também exibem o tooltip de skills ao passar o mouse nos chips de personagens nas seções "Usado por" / "Recomendado para".',
          '武器・聖遺物の詳細ページでも、「使用キャラ」セクションのキャラチップにスキルツールチップが表示されるようになりました。',
          '武器和圣遗物详情页中，"使用角色"/"推荐角色"栏的角色卡片也新增了技能循环预览提示框。',
        ),
      },
    ],
  },
  {
    version: '1.5',
    date: '2026-05-15',
    title: m('LGPD Compliance & Mobile Filters', 'LGPD e Filtros Mobile', 'LGPD対応・モバイルフィルター', 'LGPD合规与移动端筛选'),
    changes: [
      {
        type: 'new',
        text: m(
          'Added a privacy consent banner (LGPD/GDPR) explaining exactly what data is stored locally and why. No tracking cookies are used.',
          'Adicionado banner de consentimento de privacidade (LGPD) explicando exatamente quais dados são armazenados localmente e por quê. Nenhum cookie de rastreamento é utilizado.',
          'ローカルに保存されるデータとその理由を説明するプライバシー同意バナー（LGPD/GDPR）を追加しました。トラッキングクッキーは使用されません。',
          '新增隐私同意横幅（LGPD/GDPR），详细说明本地存储的数据及其原因。不使用任何跟踪Cookie。',
        ),
      },
      {
        type: 'improved',
        text: m(
          'All filter pages (weapons, artifacts, items, enemies, domains) now show dropdown selects on mobile instead of overflowing chip rows.',
          'Todas as páginas de filtro (armas, artefatos, itens, inimigos, domínios) agora exibem dropdowns no mobile em vez de linhas de chips.',
          'すべてのフィルターページ（武器・聖遺物・アイテム・敵・秘境）のモバイル表示でチップ行の代わりにドロップダウンを使用するようになりました。',
          '所有筛选页面（武器、圣遗物、道具、敌人、秘境）在移动端现在使用下拉选择框，替代溢出的标签行。',
        ),
      },
    ],
  },
  {
    version: '1.4',
    date: '2026-05-09',
    title: m('Smoother Loading & Animations', 'Carregamento e Animações Fluidas', 'ローディング・アニメーション改善', '加载与动画优化'),
    changes: [
      {
        type: 'improved',
        text: m(
          'Character card images now fade in smoothly from the element-colored background instead of popping in abruptly.',
          'As imagens dos cards de personagem agora surgem suavemente do fundo colorido pelo elemento, sem aparecer abruptamente.',
          'キャラクターカードの画像が突然表示される代わりに、元素カラーの背景からスムーズにフェードインするようになりました。',
          '角色卡片图片现在从元素色背景平滑淡入，不再突兀闪现。',
        ),
      },
      {
        type: 'new',
        text: m(
          'Character cards animate in with a staggered entrance — each card slides up in sequence when the page loads or filters change.',
          'Os cards de personagem agora surgem com uma animação escalonada — cada card desliza para cima em sequência ao carregar a página ou mudar os filtros.',
          'キャラクターカードがページ読み込みやフィルター変更時に順番にスライドアップするスタッガーアニメーションで表示されるようになりました。',
          '角色卡片在页面加载或筛选变更时，以错落有致的入场动画依次滑入。',
        ),
      },
    ],
  },
  {
    version: '1.3',
    date: '2026-05-09',
    title: m('Gallery, Mobile Polish & Fixes', 'Galeria, Mobile e Correções', 'ギャラリー・モバイル改善', '画廊与移动端优化'),
    changes: [
      {
        type: 'new',
        text: m(
          'Character overview now has an image gallery with a scrollable carousel, fullscreen lightbox, keyboard navigation, and download button.',
          'A visão geral do personagem agora tem uma galeria de imagens com carrossel, lightbox em tela cheia, navegação por teclado e botão de download.',
          'キャラクター概要にスクロール可能なカルーセル・フルスクリーンライトボックス・キーボードナビ・ダウンロードボタン付きのギャラリーを追加しました。',
          '角色概览新增图片画廊，支持轮播滚动、全屏灯箱、键盘导航及下载功能。',
        ),
      },
      {
        type: 'new',
        text: m(
          'Promotional images can now be added to any character via the admin panel.',
          'Imagens promocionais agora podem ser adicionadas a qualquer personagem pelo painel de administração.',
          '管理パネルからキャラクターにプロモーション画像を追加できるようになりました。',
          '现可通过管理面板为角色添加宣传图片。',
        ),
      },
      {
        type: 'improved',
        text: m(
          'Character filters on mobile now use dropdowns instead of scrollable chips, making it easier to select options.',
          'Os filtros de personagens no mobile agora usam dropdowns em vez de chips roláveis, facilitando a seleção.',
          'モバイルのキャラクターフィルターがスクロール可能なチップからドロップダウンに変わり、選択しやすくなりました。',
          '移动端角色筛选改用下拉框替代可滚动标签，操作更便捷。',
        ),
      },
      {
        type: 'fixed',
        text: m(
          'Tapping an item chip on mobile now correctly shows the tooltip on first tap and navigates on second tap.',
          'Tocar em um chip de item no mobile agora exibe o tooltip no primeiro toque e navega no segundo, corretamente.',
          'モバイルでアイテムチップをタップしたとき、1回目でツールチップを表示し、2回目でページに移動するよう修正しました。',
          '修复了移动端点击物品标签的交互：第一次点击显示提示框，第二次点击跳转页面。',
        ),
      },
      {
        type: 'fixed',
        text: m(
          'Page loading indicator no longer appears when opening a tooltip on mobile.',
          'O indicador de carregamento de página não aparece mais ao abrir um tooltip no mobile.',
          'モバイルでツールチップを開く際にページ読み込みインジケーターが表示されなくなりました。',
          '修复了移动端打开提示框时出现页面加载指示器的问题。',
        ),
      },
      {
        type: 'fixed',
        text: m(
          'Rarity bar on character cards no longer overflows the rounded corners.',
          'A barra de raridade nos cards de personagem não ultrapassa mais os cantos arredondados.',
          'キャラクターカードのレアリティバーが角丸からはみ出さなくなりました。',
          '修复了角色卡片稀有度色条溢出圆角的问题。',
        ),
      },
    ],
  },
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

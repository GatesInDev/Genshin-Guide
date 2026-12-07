/**
 * Central UI string dictionary in 4 languages.
 * Usage: import { UI } from '@/lib/uiStrings'
 *        then pass to t(): t(UI.nav_characters)
 */

export type Lang = 'en' | 'pt' | 'ja' | 'zh'
export type LangMap = Record<Lang, string>

function m(en: string, pt: string, ja: string, zh: string): LangMap {
  return { en, pt, ja, zh }
}

export const UI = {
  // ─── Navigation ──────────────────────────────────────────────────
  nav_home:       m('Home',       'Início',      'ホーム',        '主页'),
  nav_characters: m('Characters', 'Personagens', 'キャラクター',   '角色'),
  nav_weapons:    m('Weapons',    'Armas',       '武器',          '武器'),
  nav_artifacts:  m('Artifacts',  'Artefatos',   '聖遺物',        '圣遗物'),
  nav_items:      m('Items',      'Itens',       'アイテム',      '道具'),
  nav_domains:    m('Domains',    'Domínios',    '秘境',          '秘境'),
  nav_enemies:    m('Enemies',    'Inimigos',    '敵',            '敌人'),
  nav_tierlist:   m('Tier List',  'Tier List',   '強さランク',     '强度榜'),
  nav_calendar:   m('Calendar',   'Calendário',  'カレンダー',    '日历'),
  nav_about:      m('About',      'Sobre',       '概要',          '关于'),
  nav_settings:   m('Settings',   'Config.',     '設定',          '设置'),
  nav_more:       m('More',       'Mais',        'もっと',        '更多'),
  nav_open_menu:  m('Open menu',  'Abrir menu',  'メニューを開く', '打开菜单'),
  nav_close_menu: m('Close menu', 'Fechar menu', 'メニューを閉じる', '关闭菜单'),

  // ─── Talent type labels ───────────────────────────────────────────
  talent_normal: m('Normal', 'Normal',  '通常攻撃', '普通攻击'),
  talent_skill:  m('Skill',  'Skill',   '元素スキル', '元素战技'),
  talent_burst:  m('Burst',  'Burst',   '元素爆発', '元素爆发'),

  home_subtitle:        m('Complete guide for Genshin Impact',  'Guia completo para Genshin Impact',   'Genshin Impact 完全ガイド',        '原神完整攻略'),
  home_desc_characters: m('Builds, talents & ascension',        'Builds, talentos & ascensão',         'ビルド・天賦・突破',                '配装·天赋·突破'),
  home_desc_weapons:    m('Stats & ascension costs',            'Stats & custos de ascensão',           '属性・突破コスト',                 '属性·突破费用'),
  home_desc_artifacts:  m('Set bonuses & farming',              'Bônus de set & farm',                  'セット効果・ファーム',              '套装效果·刷取'),
  home_desc_items:      m('Materials & resources',              'Materiais & recursos',                 '素材・リソース',                   '素材·资源'),
  home_desc_domains:    m('Farming schedules & rewards',        'Agenda de farm & recompensas',         'ファームスケジュール・報酬',        '刷取时间表·奖励'),
  home_desc_enemies:    m('Locations & drop rates',             'Locais & taxas de drop',               '出現場所・ドロップ率',              '刷怪地点·掉落率'),
  home_desc_tierlist:   m('Character rankings',                 'Ranking de personagens',               'キャラクターランキング',            '角色强度榜'),
  home_desc_calendar:   m('Domain & birthday schedule',         'Agenda de domínios & aniversários',    '秘境・誕生日スケジュール',          '秘境·生日日程'),

  // ─── Footer ──────────────────────────────────────────────────────
  footer_tagline: m(
    'A fan guide for Genshin Impact — characters, builds, weapons and artifacts.',
    'Um guia de fã para Genshin Impact — personagens, builds, armas e artefatos.',
    'Genshin Impactのファンガイド — キャラクター、ビルド、武器、聖遺物。',
    '原神粉丝指南 — 角色、配装、武器和圣遗物。',
  ),
  footer_guide:        m('Guide',        'Guia',        'ガイド',    '指南'),
  footer_officialsite: m('Official Site','Site Oficial','公式サイト', '官方网站'),
  footer_madeby:       m('Made with love by', 'Feito com carinho por', '制作：', '制作：'),
  footer_disclaimer: m(
    'Teyvat Archive is not affiliated with HoYoverse. Genshin Impact™ is a trademark of HoYoverse Co., Ltd.',
    'Teyvat Archive não é afiliado à HoYoverse. Genshin Impact™ é marca registrada da HoYoverse Co., Ltd.',
    'Teyvat ArchiveはHoYoverseと無関係です。Genshin Impact™はHoYoverse Co., Ltd.の商標です。',
    'Teyvat Archive与HoYoverse无关联。Genshin Impact™是HoYoverse Co., Ltd.的商标。',
  ),

  // ─── Home ────────────────────────────────────────────────────────
  home_fan_guide:  m('Fan Guide',   'Guia de Fã',   'ファンガイド', '粉丝指南'),
  home_hero_sub: m(
    'Your complete guide to Teyvat — characters, builds, weapons and artifacts.',
    'Seu guia completo para Teyvat — personagens, builds, armas e artefatos.',
    'テイワットの完全ガイド — キャラクター、ビルド、武器、聖遺物。',
    '提瓦特完全指南 — 角色、配装、武器和圣遗物。',
  ),
  home_explore:      m('Explore',    'Explorar',   '探索',          '探索'),
  home_everything:   m('Everything about Genshin Impact in one place', 'Tudo sobre Genshin Impact em um só lugar', 'Genshin Impactの全情報をここで', '所有原神信息汇聚于此'),
  home_recent_chars: m('Recent Characters',       'Personagens Recentes',       '最近のキャラクター',  '最新角色'),
  home_latest_added: m('Latest added to the guide','Últimos adicionados ao guia','ガイドに最新追加',    '最新加入指南'),
  home_see_all:      m('See all',    'Ver todos',  'すべて見る',    '查看全部'),
  home_about_project:m('About the project','Sobre o projeto','プロジェクトについて','关于项目'),
  home_about_desc: m(
    'A fan guide created by GatesInDev and Stouwlnia. Born in 2023 as a learning project and completely rebuilt. Not affiliated with HoYoverse.',
    'Um guia de fã criado por GatesInDev e Stouwlnia. Nasceu em 2023 como projeto de aprendizado e foi completamente refeito. Não afiliado com HoYoverse.',
    'GatesInDevとStouwlniaが制作したファンガイド。2023年に学習プロジェクトとして誕生し、完全に再構築。HoYoverseとは無関係です。',
    '由GatesInDev和Stouwlnia创作的粉丝指南。2023年作为学习项目诞生并完全重建。与HoYoverse无关联。',
  ),
  home_learn_more:   m('Learn more', 'Saber mais', '詳しく見る',   '了解更多'),

  // ─── Home Dashboard ──────────────────────────────────────────────
  home_today_drops:    m("Today's Drops",        'Drops de Hoje',        '今日のドロップ',      '今日掉落'),
  home_today_domains:  m("Today's Domains",      'Domínios de Hoje',     '今日の秘境',         '今日秘境'),
  home_sunday_all:     m('All available (Sunday)','Todos disponíveis (Domingo)','全て利用可能（日曜）','全部开放（周日）'),
  home_birthdays:      m('Upcoming Birthdays',   'Aniversários',         '誕生日',             '近期生日'),
  home_bday_today:     m('Today',                'Hoje',                 '今日',               '今天'),
  home_bday_tomorrow:  m('Tomorrow',             'Amanhã',               '明日',               '明天'),
  home_bday_days:      m('days',                 'dias',                 '日後',               '天后'),
  home_bday_none:      m('No birthdays this week','Sem aniversários essa semana','今週誕生日なし','本周无生日'),
  home_no_domains:     m('No rotating domains today','Sem domínios rotativos hoje','今日ローテーションなし','今日无轮换秘境'),
  home_view_domains:   m('View all domains',     'Ver todos os domínios','全秘境を見る',       '查看所有秘境'),

  // ─── Shared filters ──────────────────────────────────────────────
  filter_type:       m('Type',    'Tipo',     'タイプ',  '类型'),
  filter_rarity:     m('Rarity',  'Raridade', 'レアリティ','星级'),
  filter_element:    m('Element', 'Elemento', '元素',    '元素'),
  filter_weapon:     m('Weapon',  'Arma',     '武器',    '武器'),
  filter_all:        m('All',     'Todos',    'すべて',  '全部'),
  filter_all_f:      m('All',     'Todas',    'すべて',  '全部'),
  filter_reset:      m('Reset',   'Limpar',   'リセット', '重置'),
  filter_try_adjust: m('Try adjusting your filters.', 'Tente ajustar os filtros.', 'フィルターを調整してください。', '请尝试调整筛选条件。'),

  // ─── Weapon types ─────────────────────────────────────────────────
  weapon_sword:    m('Sword',    'Espada',      '片手剣',   '单手剑'),
  weapon_claymore: m('Claymore', 'Espadão',     '両手剣',   '双手剑'),
  weapon_polearm:  m('Polearm',  'Lança',       '長柄武器', '长柄武器'),
  weapon_bow:      m('Bow',      'Arco',        '弓',      '弓'),
  weapon_catalyst: m('Catalyst', 'Catalisador', '法器',    '法器'),

  // ─── Characters list ──────────────────────────────────────────────
  chars_search:    m('Search characters…',   'Buscar personagens…',          'キャラクターを検索…',  '搜索角色…'),
  chars_count:     m('characters',           'personagens',                  'キャラクター',         '个角色'),
  chars_none:      m('No characters found.', 'Nenhum personagem encontrado.','キャラクターが見つかりません。','没有找到角色。'),
  chars_subtitle:  m('Browse all characters, filter by element, weapon and rarity.','Explore todos os personagens, filtre por elemento, arma e raridade.','元素・武器・レアリティでフィルタリング。','按元素、武器和星级筛选全部角色。'),

  // ─── Weapons list ─────────────────────────────────────────────────
  weapons_search:   m('Search weapons…',   'Buscar armas…',            '武器を検索…',      '搜索武器…'),
  weapons_count:    m('weapons',           'armas',                    '武器',             '件武器'),
  weapons_none:     m('No weapons found.', 'Nenhuma arma encontrada.', '武器が見つかりません。','没有找到武器。'),
  weapons_subtitle: m('Complete weapon list, sorted by type and rarity.','Lista completa de armas, ordenadas por tipo e raridade.','タイプ別・レアリティ別に整理された武器一覧。','按类型和星级排序的完整武器列表。'),

  // ─── Artifacts list ───────────────────────────────────────────────
  artifacts_search:    m('Search artifacts, domains or bonuses…', 'Buscar artefatos, domínios ou bônus…', '聖遺物、秘境、ボーナスを検索…', '搜索圣遗物、秘境或加成…'),
  artifacts_count:     m('sets',             'sets',                       'セット',       '套装'),
  artifacts_none:      m('No artifacts found.','Nenhum artefato encontrado.','聖遺物が見つかりません。','没有找到圣遗物。'),
  artifacts_piece:     m('Piece',            'peças',                      'セット効果',   '件套效果'),
  artifacts_view:      m('View details',     'Ver detalhes',               '詳細を見る',   '查看详情'),
  artifacts_subtitle:  m('All artifact sets with 2-piece and 4-piece bonuses.','Todos os sets de artefatos com bônus de 2 e 4 peças.','2セットと4セット効果のある聖遺物セット一覧。','所有圣遗物套装及2件套和4件套效果。'),

  // ─── Artifact detail ──────────────────────────────────────────────
  artifact_back:       m('Artifacts',    'Artefatos',    '聖遺物',          '圣遗物'),
  artifact_2pc:        m('2-Piece',      '2 Peças',      '2セット',         '2件套'),
  artifact_4pc:        m('4-Piece',      '4 Peças',      '4セット',         '4件套'),
  artifact_found_in:   m('Found in',     'Obtido em',    '入手先',          '获取秘境'),
  artifact_domain_sub: m('Domains that drop this artifact set','Domínios que dropam este set de artefatos','このセットをドロップする秘境','掉落此套装的秘境'),
  artifact_rec_for:    m('Recommended for',   'Recomendado para',    'おすすめキャラクター', '推荐角色'),
  artifact_rec_sub:    m('Characters that use this set in their builds','Personagens que usam este set em suas builds','このセットを使用するキャラクター','在配装中使用此套装的角色'),

  // ─── Items list ───────────────────────────────────────────────────
  items_dropped_by: m('Dropped By',          'Obtido de',                  'ドロップ元',           '掉落自'),
  items_none:       m('No items added yet.', 'Nenhum item cadastrado ainda.','アイテムがまだ登録されていません。','暂未添加任何物品。'),
  items_subtitle:   m('Ascension, talent, and exploration materials.','Lista de materiais de ascensão, talentos e exploração.','突破・天賦・探索素材一覧。','突破、天赋和探索素材列表。'),

  item_type_gem:    m('Character Ascension Gems',          'Gemas de Ascensão de Personagem',         'キャラクター突破素材（宝石）','角色突破宝石'),
  item_type_book:   m('Talent Books',                      'Livros de Talento',                       '天賦素材（本）',            '天赋书籍'),
  item_type_common: m('Common Materials (Normal Enemies)', 'Material Comum (Inimigos Normais)',        '一般素材（通常エネミー）',   '普通素材（普通敌人）'),
  item_type_elite:  m('Elite Material',                    'Material Elite',                          'エリート素材',             '精英素材'),
  item_type_boss:   m('Boss Material',                     'Material de Chefe',                       'ボス素材',                'Boss素材'),
  item_type_weekly: m('Weekly Boss Material',              'Material de Chefe Semanal',               '週ボス素材',               '周本Boss素材'),
  item_type_local:  m('Local Specialty',                   'Especialidade Local',                     '地域特産品',               '地区特产'),
  item_type_other:  m('Weapon Ascension Material',         'Material de Ascensão de Arma',            '武器突破素材',             '武器突破素材'),

  // ─── Item detail ──────────────────────────────────────────────────
  item_back:         m('Items',        'Itens',        'アイテム',   '物品'),
  item_how_obtain:   m('How to Obtain','Como Obter',   '入手方法',    '如何获取'),
  item_dropped_by:   m('Dropped By',   'Dropado por',  'ドロップ元',  '掉落自'),
  item_domains:      m('Domains',      'Domínios',     '秘境',       '秘境'),
  item_crafting:     m('Crafting',     'Síntese',      '合成',        '合成'),
  item_ingredients:  m('Ingredients',  'Ingredientes', '素材',        '材料'),
  item_view:         m('View item',    'Ver item',     'アイテムを見る', '查看物品'),

  // ─── Craft stations ───────────────────────────────────────────────
  craft_bench:       m('Crafting Bench',         'Bancada de Alquimia',          '調合台',                '合成台'),
  craft_forge:       m('Forge',                  'Forja',                        '鍛冶台',                '锻造台'),
  craft_strongbox:   m('Strongbox',              'Caixa de Conversão',           '変換装置',              '兑换装置'),
  craft_transformer: m('Parametric Transformer', 'Transformador Paramétrico',    'パラメトリック変換器',   '参量质变仪'),

  // ─── Enemies list ─────────────────────────────────────────────────
  enemies_search:    m('Search enemies…',   'Buscar inimigos…',           '敵を検索…',          '搜索敌人…'),
  enemies_count:     m('enemies',           'inimigos',                   '体',                '个敌人'),
  enemies_none:      m('No enemies found.', 'Nenhum inimigo encontrado.', '敵が見つかりません。','没有找到敌人。'),
  enemies_subtitle:  m('All enemies, elites, and bosses of Teyvat.','Todos os inimigos, elites e chefes do mundo de Teyvat.','テイワットのすべての敵・エリート・ボス。','提瓦特所有敌人、精英和Boss。'),

  mob_boss:   m('Boss',   'Chefe',   'ボス',    'Boss'),
  mob_weekly: m('Weekly', 'Semanal', '週ボス',   '周本'),
  mob_elite:  m('Elite',  'Elite',   'エリート', '精英'),
  mob_common: m('Common', 'Comum',   '一般',     '普通'),
  mob_other:  m('Other',  'Outro',   'その他',   '其他'),
  mob_bosses: m('Bosses', 'Chefes',  'ボス',    'Boss'),
  mob_weeklies: m('Weekly', 'Semanais', '週ボス', '周本'),
  mob_commons:  m('Common', 'Comuns',   '一般',   '普通'),

  // ─── Mob detail ───────────────────────────────────────────────────
  mob_back:          m('Enemies',     'Inimigos',        '敵',           '敌人'),
  mob_phases:        m('Challenge Phases','Fases',        'チャレンジフェーズ','挑战阶段'),
  mob_boss_material: m('Boss Material','Material do Chefe','ボス素材',    'Boss素材'),
  mob_weekly_note:   m('1 random item per week from the drops below','1 item aleatório por semana entre os drops abaixo','下記ドロップから週1回ランダム入手','每周从以下掉落物中随机获得1个'),
  mob_drops:         m('Drops',       'Drops',           'ドロップ',     '掉落物'),
  mob_no_drops:      m('No drops registered for this enemy.','Nenhum drop registrado para este inimigo.','このエネミーのドロップが登録されていません。','该敌人暂无掉落记录。'),
  mob_mat_abbr:      m('mat.',        'mat.',            '素材',         '素材'),

  // ─── Domains list ─────────────────────────────────────────────────
  domains_search:    m('Search domains…',   'Buscar domínios…',          '秘境を検索…',        '搜索秘境…'),
  domains_count:     m('domains',           'domínios',                  '秘境',              '个秘境'),
  domains_none:      m('No domains found.', 'Nenhum domínio encontrado.','秘境が見つかりません。','没有找到秘境。'),
  domains_subtitle:  m('All domains, unlock phases, and rewards.','Todos os domínios, fases de desbloqueio e recompensas.','全秘境・解放フェーズ・報酬一覧。','所有秘境、解锁阶段及奖励。'),
  domains_phase:   m('phase',             'fase',                      'フェーズ',           '阶段'),
  domains_phases:  m('phases',            'fases',                     'フェーズ',           '个阶段'),
  domains_today:   m('Today',             'Hoje',                      '今日',              '今天'),
  domains_items:   m('items',             'itens',                     'アイテム',           '个物品'),
  domains_view:    m('View domain',       'Ver domínio',               '秘境を見る',         '查看秘境'),
  domains_sunday:  m('Sunday',            'Domingo',                   '日曜日',             '周日'),

  domain_artifacts:   m('Artifacts',  'Artefatos', '聖遺物',  '圣遗物'),
  domain_talent:      m('Talent',     'Talento',   '天賦',    '天赋'),
  domain_weapons_asc: m('Weapons',    'Armas',     '武器',    '武器'),
  domain_trounce:     m('Trounce',    'Trounce',   '討伐',    '征讨'),
  domain_one_time:    m('One-time',   'Único',     '単回',    '单次'),
  domain_other:       m('Other',      'Outro',     'その他',  '其他'),

  // ─── Domain detail ────────────────────────────────────────────────
  domain_back:            m('Domains',          'Domínios',              '秘境',                  '秘境'),
  domain_avail_today_sun: m('Available Today (Sunday)','Disponível Hoje (Domingo)','本日利用可能（日曜日）','今日可挑战（周日）'),
  domain_todays_drops:    m("Today's Drops",    'Drops de Hoje',         '今日のドロップ',          '今日掉落'),
  domain_all_groups:      m('All groups',       'Todos os grupos',       '全グループ',             '所有组别'),
  domain_weekly_rot:      m('Weekly Rotation',  'Rotação Semanal',       '週間ローテーション',      '每周轮换'),
  domain_drops_by_day:    m('Available drops by day (resets at 04:00 server time)','Drops disponíveis por dia (reset às 04:00 hora do servidor)','曜日別ドロップ（サーバー時間04:00にリセット）','每日可获取掉落物（服务器时间04:00重置）'),
  domain_phases:          m('Phases',           'Fases',                 'フェーズ',               '阶段'),
  domain_unlock_rewards:  m('Unlock requirements and rewards per phase','Requisitos de desbloqueio e recompensas por fase','フェーズごとの解放条件と報酬','每阶段解锁条件和奖励'),
  domain_rewards:         m('Rewards',          'Recompensas',           '報酬',                  '奖励'),
  domain_no_info:         m('No additional information available.','Nenhuma informação adicional disponível.','追加情報はありません。','暂无其他信息。'),

  // ─── Character detail ─────────────────────────────────────────────
  char_back:          m('Characters',    'Personagens',   'キャラクター',       '角色'),
  char_weapon:        m('Weapon',        'Arma',          '武器',              '武器'),
  char_region:        m('Region',        'Região',        '地域',              '地区'),
  char_ascension:     m('Ascension',     'Ascensão',      '突破',              '突破'),
  char_constell:      m('Constellation', 'Constelação',   '命ノ星座',           '命之座'),
  char_birthday:      m('Birthday',      'Aniversário',   '誕生日',             '生日'),
  char_sections:      m('Character sections','Seções do personagem','キャラクターセクション','角色版块'),
  char_tab_overview:  m('Overview',      'Visão Geral',   '概要',              '概览'),
  char_tab_stats:     m('Stats',         'Estatísticas',  '属性',              '属性'),
  char_tab_talents:        m('Talents',        'Talentos',     '天賦',        '天赋'),
  char_tab_constellations: m('Constellation', 'Constelação',  '命ノ星座',     '命之座'),
  char_tab_materials:      m('Materials',     'Materiais',    '素材',         '素材'),
  char_tab_builds:         m('Builds',        'Builds',       'ビルド',        '配装'),
  char_base_stats:    m('Base Statistics (Lv. 90)','Estatísticas Base (Nv. 90)','基礎属性（Lv.90）','基础属性（90级）'),
  char_asc_stats:     m('Ascension Stats','Estatísticas de Ascensão','突破属性','突破属性'),
  char_level:         m('Level',         'Nível',         'レベル',             '等级'),
  char_materials:     m('Materials',     'Materiais',     '素材',              '素材'),
  char_total_lv90:    m('Total Lv.90',   'Total Nv.90',   '合計Lv.90',         '合计90级'),
  char_no_stats:      m('No statistics available.','Nenhuma estatística disponível.','属性データがありません。','暂无属性数据。'),
  char_talent_costs:  m('Talent Level Costs','Custo por Nível de Talento','天賦レベルコスト','天赋等级费用'),
  char_mats_per_lvl:  m('Materials per level (per individual skill)','Materiais por nível (por habilidade individual)','レベルごとの素材（個別スキル）','每级所需素材（单个技能）'),
  char_view_skill:    m('View Skill Details','Ver Detalhes da Habilidade','スキル詳細を見る','查看技能详情'),
  char_no_talents:    m('No talents available.','Nenhum talento cadastrado.','天賦データがありません。','暂无天赋数据。'),
  char_asc_mats:      m('Ascension Materials','Materiais de Ascensão','突破素材','突破素材'),
  char_asc_cost:      m('Cost per phase — total to Lv. 90','Custo por fase — total para Nv. 90','フェーズごとのコスト（Lv.90まで）','每阶段费用（至90级）'),
  char_no_asc_mats:   m('No ascension materials available.','Nenhum material de ascensão cadastrado.','突破素材がありません。','暂无突破素材。'),
  char_talent_mats:   m('Talent Materials','Materiais de Talento','天賦素材','天赋素材'),
  char_cost_per_lvl:  m('Cost per level (per individual skill)','Custo por nível (por habilidade individual)','レベルごとのコスト（個別スキル）','每级费用（单个技能）'),
  char_rec_builds:    m('Recommended Builds','Builds Recomendadas','おすすめビルド','推荐配装'),
  char_builds_sub:    m('Ordered by priority — best first','Ordenadas por prioridade — melhor primeiro','優先度順（最良を先頭に）','按优先级排序（最佳在前）'),
  build_guide_title:  m('In-depth Guide','Guia Aprofundado','詳細ガイド','深度攻略'),
  build_guide_by:     m('Theorycrafted by','Theorycraftado por','TC by','TC by'),
  char_artifacts:     m('Artifacts',     'Artefatos',     '聖遺物',             '圣遗物'),
  char_weapons_pri:   m('Weapons (priority)','Armas (prioridade)','武器（優先度順）','武器（优先级）'),
  char_main_stats:       m('Main Stats',       'Stats Principais',      'メインステータス',  '主属性'),
  char_substats:         m('Substats',          'Substats',              'サブステータス',     '副属性'),
  char_talent_priority:  m('Talent Priority',   'Prioridade de Talento', '天賦優先度',         '天赋优先级'),
  char_hourglass:        m('Hourglass',         'Ampulheta',             '砂時計',             '沙漏'),
  char_goblet:           m('Goblet',            'Cálice',                '杯',                '圣杯'),
  char_crown:            m('Crown',             'Coroa',                 '理冠',               '头冠'),
  char_team_comp:        m('Team Composition',  'Composição de Time',    'チーム編成',         '队伍阵容'),
  char_team_no_data:     m('No team data for this build yet.', 'Sem dados de time para este build ainda.', 'このビルドのチームデータはまだありません。', '此配装暂无队伍数据。'),
  char_phase:         m('Phase',         'Fase',          'フェーズ',           '阶段'),
  char_atk:           m('ATK',           'ATQ',           '攻撃',              'ATK'),
  char_def:           m('DEF',           'DEF',           '防御',              'DEF'),
  char_total_lv10:    m('Total Lv.10',   'Total Nv.10',   '合計Lv.10',         '合计10级'),
  char_tab_evolve:    m('Evolve',        'Evoluir',       '育成',               '培养'),
  evolve_subtitle:    m('Select what you want to upgrade and calculate the total material cost.','Selecione o que deseja evoluir e calcule o custo total de materiais.','育成内容を選択して素材の合計コストを計算。','选择要培养的内容，计算所需素材总量。'),
  evolve_skills:      m('Talent Levels', 'Níveis de Talento', '天賦レベル',      '天赋等级'),
  evolve_total:       m('Total Cost',    'Custo Total',       '合計コスト',      '总费用'),
  evolve_print:       m('Export PDF','Exportar PDF','PDFエクスポート','导出PDF'),
  evolve_nothing:     m('Select an upgrade range above to see the total cost.','Selecione um intervalo de evolução para ver o custo total.','育成範囲を選択してコストを確認してください。','请选择培养范围以查看总费用。'),
  evolve_craft_tip:   m('Tip: 3× lower-tier materials of the same type can be crafted into 1× higher-tier at the Crafting Bench.','Dica: 3× materiais de tier inferior do mesmo tipo podem ser combinados em 1× tier superior na Bancada de Síntese.','ヒント：同種の低ランク素材3個は調合台で高ランク素材1個に変換できます。','提示：同类型低品质素材可3:1合成为高品质素材。'),

  // ─── Weapon detail ────────────────────────────────────────────────
  weapon_back:       m('Weapons',        'Armas',         '武器',              '武器'),
  weapon_passive:    m('Passive',        'Passiva',       'パッシブ',           '被动'),
  weapon_stats_asc:  m('Stats & Ascension','Estatísticas & Ascensão','属性＆突破','属性&突破'),
  weapon_attrs_lv:   m('Attributes by level — highlighted rows show ascension phases','Atributos por nível — linhas destacadas indicam fase de ascensão','レベル別属性（ハイライト行は突破フェーズ）','各等级属性（高亮行表示突破阶段）'),
  weapon_base:       m('Base',           'Base',          '基礎',              '基础'),
  weapon_stats:      m('Stats',          'Estatísticas',  '属性',              '属性'),
  weapon_base_attrs: m('Base attributes by level','Atributos base por nível','レベル別基礎属性','各等级基础属性'),
  weapon_asc_phases: m('Ascension Phases','Fases de Ascensão','突破フェーズ','突破阶段'),
  weapon_mora_mats:  m('Mora and material cost per phase','Custo de mora e materiais por fase','フェーズごとのモラと素材コスト','每阶段摩拉和素材费用'),
  weapon_asc_mats:   m('Ascension Materials','Materiais de Ascensão','突破素材','突破素材'),
  weapon_total_asc:  m('Total for full ascension','Total para ascensão completa','完全突破の合計','完整突破合计'),
  weapon_level:      m('Level',          'Nível',         'レベル',             '等级'),
  weapon_materials:  m('Materials',      'Materiais',     '素材',              '素材'),
  weapon_phase:      m('Phase',          'Fase',          'フェーズ',           '阶段'),
  weapon_used_by:    m('Used by',        'Usado por',     '使用キャラ',         '使用角色'),

  // ─── ItemChip tooltip ─────────────────────────────────────────────
  chip_view_weapon:  m('View weapon details',  'Ver detalhes da arma',  '武器詳細を見る',     '查看武器详情'),
  chip_view_set:     m('View set details',     'Ver detalhes do set',   'セット詳細を見る',   '查看套装详情'),
  chip_view_item:    m('View item details',    'Ver detalhes do item',  'アイテム詳細を見る', '查看物品详情'),
  chip_atk_base:     m('ATK Base',       'ATQ Base',      'ATK基礎',            'ATK基础'),
  chip_atk_max:      m('ATK Max (Lv.90)','ATQ Máx (Lv.90)','ATK最大（Lv.90）', 'ATK最大（90级）'),
  chip_dropped_by:   m('Dropped by',     'Obtido de',     'ドロップ元',          '掉落自'),
  chip_more:         m('more',           'mais',          '他',                '其他'),

  // ─── Tier List ────────────────────────────────────────────────────
  tierlist_sub: m(
    'General character ranking for current game content.',
    'Ranking geral de personagens para conteúdo atual do jogo.',
    'ゲーム現行コンテンツのキャラクター総合ランキング。',
    '当前游戏内容的角色综合评级。',
  ),
  tierlist_note: m(
    "The tier list is based on overall performance in Spiral Abyss. Admins can set each character's tier.",
    'A tier list é baseada no desempenho geral em Spiral Abyss. Admin pode definir o tier de cada personagem.',
    'ティアリストは螺旋の間の総合パフォーマンスに基づいています。管理者が各キャラクターのティアを設定できます。',
    '强度榜基于深境螺旋的综合表现。管理员可为每个角色设置评级。',
  ),
  tierlist_unranked: m('Unranked', 'Sem ranking', 'ランク外', '未排名'),

  // ─── Settings ─────────────────────────────────────────────────────
  settings_subtitle:   m('Global guide preferences.','Preferências globais do guia.','ガイドのグローバル設定。','指南全局偏好设置。'),
  settings_lang:       m('Language',  'Idioma',   '言語',    '语言'),
  settings_lang_desc:  m('Choose the interface language.','Escolha o idioma da interface.','インターフェース言語を選択してください。','选择界面语言。'),
  settings_server:     m('Server',    'Servidor', 'サーバー', '服务器'),
  settings_server_desc: m(
    'Choose your game server. Used to calculate which domain rotation is active today (resets at 04:00 server time).',
    'Escolha o servidor que você joga. Usado para calcular qual rotação de domínios está ativa hoje (reset às 04:00 horário do servidor).',
    'ゲームサーバーを選択してください。本日のアクティブな秘境ローテーションの計算に使用されます（サーバー時間04:00にリセット）。',
    '选择您的游戏服务器，用于计算今日激活的秘境轮换（服务器时间04:00重置）。',
  ),
  settings_ingame_today: m('In-game today:',  'Hoje no jogo:', '今日のゲーム：', '今日游戏：'),
  settings_sunday_all:   m('Sunday — all domains available','Domingo — todos os domínios disponíveis','日曜日 — 全秘境が利用可能','周日 — 所有秘境均可挑战'),

  // ─── About ────────────────────────────────────────────────────────
  about_project:  m('The Project',  'O Projeto',  'プロジェクト', '项目'),
  about_title:    m('About',        'Sobre',      '概要',        '关于'),
  about_origin:   m('The Origin',   'A Origem',   '起源',        '起源'),
  about_origin_text: m(
    'Teyvat Archive was born in 2023 as a learning project created by GatesInDev and his friend Stouwlnia. It was a simple HTML/CSS site with a Pyro characters page, an interactive map, and a few features — but it was the starting point of a real learning journey.',
    'O Teyvat Archive nasceu em 2023 como um projeto de aprendizado criado por GatesInDev e seu amigo Stouwlnia. Era um site HTML/CSS simples com uma página de personagens Pyro, um mapa interativo e poucos recursos — mas foi o ponto de partida de uma jornada de aprendizado real.',
    'Teyvat Archiveは2023年にGatesInDevとその友人Stouwlniaが学習プロジェクトとして誕生させました。Pyroキャラクターページ、インタラクティブマップなどのシンプルなHTML/CSSサイトでしたが、本当の学習の旅の出発点でした。',
    'Teyvat Archive诞生于2023年，是GatesInDev和他的朋友Stouwlnia共同创作的学习项目。最初是一个简单的HTML/CSS网站，但这是真正学习之旅的起点。',
  ),
  about_remake:  m('The Remake',   'O Remake',   'リメイク',    '重制版'),
  about_remake_text: m(
    'Years later, the project was completely rebuilt from scratch using modern technologies: Next.js 16, MongoDB Atlas and GitHub Pages. The goal is to provide a complete multilingual guide with characters, builds, weapons, artifacts, and a tier list.',
    'Anos depois, o projeto foi completamente refeito do zero usando tecnologias modernas: Next.js 16, MongoDB Atlas e GitHub Pages. O objetivo é fornecer um guia completo e multilíngue com personagens, builds, armas, artefatos e tier list.',
    '数年後、Next.js 16、MongoDB Atlas、GitHub Pagesなどのモダンな技術を使って完全に再構築されました。キャラクター、ビルド、武器、聖遺物、ティアリストを含む多言語対応の完全ガイドを提供することが目標です。',
    '数年后，该项目使用Next.js 16、MongoDB Atlas和GitHub Pages等现代技术完全重建。目标是提供包含角色、配装、武器、圣遗物和强度榜的完整多语言指南。',
  ),
  about_support: m('Support the Project', 'Apoie o Projeto', 'プロジェクトを支援', '支持项目'),
  about_support_text: m(
    'Teyvat Archive is free and ad-free. If you find it useful, consider buying me a coffee — it helps keep the project going.',
    'O Teyvat Archive é gratuito e sem anúncios. Se achar útil, considere me pagar um café — ajuda a manter o projeto.',
    'Teyvat Archiveは無料・広告なしです。役に立てたら、コーヒーを奢ってください — プロジェクトの維持に役立ちます。',
    'Teyvat Archive免费且无广告。如果觉得有用，请考虑请我喝杯咖啡——帮助维持项目运行。',
  ),
  about_kofi_btn: m('Buy me a coffee', 'Me pague um café', 'コーヒーを奢る', '请我喝咖啡'),
  about_legal:  m('Legal Notice', 'Aviso Legal', '法的注意事項', '法律声明'),
  about_legal_text: m(
    'Teyvat Archive is a non-commercial fan project and is not affiliated with HoYoverse Co., Ltd. Genshin Impact™ and all its characters and assets are the property of HoYoverse. This site does not use proprietary assets without permission — all images are provided via external URLs by the site administrator.',
    'Teyvat Archive é um projeto de fã não comercial e não é afiliado à HoYoverse Co., Ltd. Genshin Impact™ e todos os seus personagens e assets são propriedade da HoYoverse. Este site não usa assets proprietários sem permissão — todas as imagens são fornecidas via URLs externas pelo administrador do site.',
    'Teyvat Archiveは非商業的なファンプロジェクトであり、HoYoverse Co., Ltd.とは無関係です。Genshin Impact™およびすべてのキャラクターとアセットはHoYoverseの財産です。このサイトは許可なく独自のアセットを使用していません——すべての画像はサイト管理者による外部URLで提供されています。',
    'Teyvat Archive是一个非商业性粉丝项目，与HoYoverse Co., Ltd.无关联。Genshin Impact™及其所有角色和资产均属HoYoverse所有。本站未经许可不使用任何专有资产——所有图片均由网站管理员通过外部URL提供。',
  ),
  tech_react_framework: m('React framework',  'Framework React',  'Reactフレームワーク', 'React框架'),
  tech_static_typing:   m('Static typing',    'Tipagem estática', '静的型付け',          '静态类型'),
  tech_database:        m('Database',         'Banco de dados',   'データベース',         '数据库'),
  tech_mongodb_odm:     m('MongoDB ODM',      'ODM para MongoDB', 'MongoDB ODM',         'MongoDB ODM'),
  tech_hosting:         m('Hosting',          'Hospedagem',       'ホスティング',         '托管'),
  tech_styling:         m('Styling',          'Estilização',      'スタイリング',         '样式'),

  // ─── Changelog ────────────────────────────────────────────────────
  changelog_title:      m("What's New",       'Novidades',        '更新情報',             '最新动态'),
  changelog_got_it:     m('Got it',           'Entendido',        'わかった',             '知道了'),
  changelog_new:        m('New',              'Novo',             '新機能',               '新功能'),
  changelog_improved:   m('Improved',         'Melhorado',        '改善',                '改进'),
  changelog_fixed:      m('Fixed',            'Corrigido',        '修正',                '修复'),
  changelog_version:    m('Version',          'Versão',           'バージョン',            '版本'),
} as const

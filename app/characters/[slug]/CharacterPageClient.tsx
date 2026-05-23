'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Fragment, useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import ItemChip, { ItemData } from '@/components/ItemChip/ItemChip'
import ReactMarkdown from 'react-markdown'
import { RichText, richMdComponents } from '@/lib/richText'
import { StarIcon, ArrowRightIcon, CharacterIcon, TierListIcon, SparkleIcon, GemIcon, WeaponIcon, XIcon, ChevronLeftIcon, ChevronRightIcon, ChevronDownIcon, HexagonIcon, DownloadIcon, ArrowUpIcon, ExternalLinkIcon } from '@/components/Icons/Icons'
import { useSearchParams, useRouter } from 'next/navigation'
import styles from './character.module.css'
import listStyles from '../characters.module.css'
import kqmLogo from '../../media/kqm-favicon-no-flower.webp'

const ELEMENT_COLORS: Record<string, string> = {
  Pyro: '#ef7a40', Hydro: '#31a2f4', Anemo: '#4ec99a',
  Geo: '#c8a835',  Electro: '#a176d1', Cryo: '#7cc9e5', Dendro: '#79c41e',
}

interface Weapon {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  type: string; rarity: number
  baseAtk?: number; maxAtk?: number; subStat?: string; subStatValue?: string
  passive?: string; passivePt?: string; thumbnail?: string
}

interface Artifact {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  thumbnail?: string
  set2Bonus?: string; set2BonusPt?: string
  set4Bonus?: string; set4BonusPt?: string
}

interface BuildData {
  name?: string; namePt?: string; priority?: number
  artifacts?: string[]; weapons?: string[]
  mainStats?: { sands?: string; goblet?: string; circlet?: string }
  substats?: string[]
  talentPriority?: string[]
  teamComp?: { role?: string; options?: string | string[]; notes?: string }[]
  notes?: string; notesPt?: string
}

interface TalentLocale { name: string; description: string }

interface TalentData {
  type?: string; name?: string; icon?: string; videoUrl?: string; description?: string
  table?: { label: string; values: string[] }[]
}

interface ConstellationData {
  name: string; description?: string; icon?: string
}

interface MaterialRef {
  itemSlug?: string
  name: string
  thumbnail?: string
  quantity: number
}

interface PhaseGroup {
  phase?: number
  level?: number
  mora: number
  materials: { itemSlug?: string; name: string; quantity: number }[]
}

interface TravelerVariant {
  element: string
  talents?: TalentData[]
  builds?: BuildData[]
  talentMaterials?: MaterialRef[]
  talentLevelCosts?: PhaseGroup[]
}

interface CharacterData {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  element: string; weaponType: string; rarity: number
  region?: string; regionPt?: string; regionJa?: string; regionZh?: string
  thumbnail?: string; splashArt?: string; galleryImages?: string[]
  thumbnailAlt?: string; splashArtAlt?: string
  description?: string; descriptionPt?: string; descriptionJa?: string; descriptionZh?: string
  constellation?: string; constellationPt?: string; ascensionStat?: string
  birthday?: string
  talentsPt?: TalentLocale[]; talentsJa?: TalentLocale[]; talentsZh?: TalentLocale[]
  constellations?: ConstellationData[]; constellationBg?: string
  constellationsPt?: TalentLocale[]; constellationsJa?: TalentLocale[]; constellationsZh?: TalentLocale[]
  baseHp?: number; baseAtk?: number; baseDef?: number
  maxHp?: number; maxAtk?: number; maxDef?: number
  statTable?: { label: string; values: string[] }[]
  ascensionMaterials?: MaterialRef[]
  talentMaterials?: MaterialRef[]
  ascensionPhases?: PhaseGroup[]
  talentLevelCosts?: PhaseGroup[]
  builds?: BuildData[]; talents?: TalentData[]
  buildGuide?: {
    content?: string; contentPt?: string; contentJa?: string; contentZh?: string
    source?: string; sourceUrl?: string; authors?: string[]
  }
  variants?: TravelerVariant[]
}

interface TeamChar {
  slug: string
  name: string; namePt?: string; nameJa?: string; nameZh?: string
  element: string; thumbnail?: string; rarity: number
}

interface Props {
  ch: CharacterData
  weapons: Weapon[]
  artifacts: Artifact[]
  materials: any[]
  mobs?: any[]
  allChars?: TeamChar[]
}

type TabKey = 'overview' | 'stats' | 'talentos' | 'constelacoes' | 'materiais' | 'builds' | 'evolve'
const VALID_TABS: TabKey[] = ['overview', 'stats', 'talentos', 'constelacoes', 'materiais', 'builds', 'evolve']

const HEX_POS = [
  { left: '50%', top: '11%' },
  { left: '84%', top: '31%' },
  { left: '84%', top: '69%' },
  { left: '50%', top: '89%' },
  { left: '16%', top: '69%' },
  { left: '16%', top: '31%' },
]

function downloadMedia(url: string, filename: string) {
  fetch(url)
    .then(r => r.blob())
    .then(blob => {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(a.href)
    })
    .catch(() => window.open(url, '_blank'))
}

export default function CharacterPageClient({ ch, weapons, artifacts, materials, mobs = [], allChars = [] }: Props) {
  const { lang, t } = useLanguage()
  const searchParams = useSearchParams()

  const getTabFromParams = useCallback(() => {
    const raw = searchParams.get('tab')
    return VALID_TABS.includes(raw as TabKey) ? raw as TabKey : 'overview'
  }, [searchParams])

  const [tab, setTab] = useState<TabKey>(getTabFromParams)

  useEffect(() => { setTab(getTabFromParams()) }, [getTabFromParams])
  const [selectedCons, setSelectedCons] = useState(0)
  const [selectedBuild, setSelectedBuild] = useState(0)
  const [evolveAscFrom, setEvolveAscFrom] = useState(0)
  const [evolveAscTo, setEvolveAscTo] = useState(() => Math.min(6, ch.ascensionPhases?.length ?? 6))
  const [evolveSkillFroms, setEvolveSkillFroms] = useState<number[]>([1, 1, 1])
  const [evolveSkillTos, setEvolveSkillTos] = useState<number[]>([10, 10, 10])
  const [evolveSkillEnabled, setEvolveSkillEnabled] = useState<boolean[]>([true, true, true])
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [galleryMounted, setGalleryMounted] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [guideEverOpened, setGuideEverOpened] = useState(false)
  const [guideLoaded, setGuideLoaded] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  const galleryTrackRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setGalleryMounted(true) }, [])
  useEffect(() => { if (tab !== 'builds') setGuideOpen(false) }, [tab])

  const router = useRouter()

  const [activeElement, setActiveElementState] = useState<string>(() => {
    const param = searchParams.get('element')
    return param ?? (ch.variants?.[0]?.element.toLowerCase() ?? 'anemo')
  })

  const [activeGender, setActiveGenderState] = useState<'male' | 'female'>(() => {
    return searchParams.get('gender') === 'female' ? 'female' : 'male'
  })

  function setElement(el: string) {
    setActiveElementState(el)
    const params = new URLSearchParams(searchParams.toString())
    params.set('element', el)
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  function setGender(g: 'male' | 'female') {
    setActiveGenderState(g)
    const params = new URLSearchParams(searchParams.toString())
    params.set('gender', g)
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  useEffect(() => {
    if (lightbox === null) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightbox(null)
      if (e.key === 'ArrowRight') setLightbox(i => i !== null ? Math.min(i + 1, galleryItems.length - 1) : null)
      if (e.key === 'ArrowLeft')  setLightbox(i => i !== null ? Math.max(i - 1, 0) : null)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox])

  function switchTab(key: TabKey) {
    setTab(key)
    requestAnimationFrame(() => {
      const isMobile = window.matchMedia('(max-width: 640px)').matches
      contentRef.current?.scrollIntoView({
        behavior: isMobile ? 'instant' : 'smooth',
        block: 'start',
      })
    })
  }

  const WEAPON_TYPE_LABELS: Record<string, typeof UI.weapon_sword> = {
    Sword: UI.weapon_sword, Claymore: UI.weapon_claymore,
    Polearm: UI.weapon_polearm, Bow: UI.weapon_bow, Catalyst: UI.weapon_catalyst,
  }

  const weaponMap = new Map(weapons.map((w) => [w.name.toLowerCase(), w]))
  const artifactMap = new Map(artifacts.map((a) => [a.name.toLowerCase(), a]))

  function cleanForLookup(name: string): string {
    return name
      .replace(/\s*\([^)]*\)/g, '')        // strip (any annotation)
      .replace(/\s*\[[^\]]*\]/g, '')        // strip [any bracket]
      .replace(/\s+\d+\s+stacks?\b/gi, '')  // "4 stacks"
      .replace(/\s+r[1-5]\b/gi, '')         // "R1"–"R5"
      .replace(/[✩★☆]+/g, '')              // star symbols
      .replace(/\*+$/, '')
      .trim()
      .toLowerCase()
  }
  const mobsMap = new Map(mobs.map((m) => [m.slug, m]))
  const charMap = new Map(allChars.map((c) => [c.name.toLowerCase(), c]))

  const moraMat = materials.find((m: any) => m.slug === 'mora')
  const moraItemData: ItemData | undefined = moraMat ? {
    kind: 'item', slug: 'mora', name: 'Mora',
    thumbnail: moraMat.thumbnail,
    rarity: moraMat.rarity ?? 1,
    description: moraMat.description,
  } : undefined
  const isTraveler = ch.slug === 'traveler'
  const activeVariant = isTraveler
    ? (ch.variants?.find(v => v.element.toLowerCase() === activeElement) ?? ch.variants?.[0])
    : undefined
  const effectiveTalents      = isTraveler ? (activeVariant?.talents      ?? []) : (ch.talents      ?? [])
  const effectiveBuilds       = isTraveler ? (activeVariant?.builds       ?? []) : (ch.builds       ?? [])
  const effectiveTalentMats   = isTraveler ? (activeVariant?.talentMaterials  ?? []) : (ch.talentMaterials  ?? [])
  const effectiveTalentCosts  = isTraveler ? (activeVariant?.talentLevelCosts ?? []) : (ch.talentLevelCosts ?? [])
  const combatTalents = effectiveTalents.filter(t => t.type !== 'Passive')
  const displayElement   = isTraveler ? (activeVariant?.element ?? ch.element) : ch.element
  const displayThumbnail = isTraveler
    ? (activeGender === 'female' ? (ch.thumbnailAlt ?? ch.thumbnail) : ch.thumbnail)
    : ch.thumbnail
  const displaySplash    = isTraveler
    ? (activeGender === 'female' ? (ch.splashArtAlt ?? ch.splashArt) : ch.splashArt)
    : ch.splashArt

  const elColor = ELEMENT_COLORS[displayElement] ?? '#888'
  const is5Star = ch.rarity === 5

  const splashBlurDataUrl = `data:image/svg+xml;base64,${btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" width="8" height="6">` +
    `<rect width="8" height="6" fill="${elColor}" opacity="0.3"/>` +
    `</svg>`
  )}`

  function entityName(en?: string, pt?: string, ja?: string, zh?: string): string {
    if (lang === 'pt') return pt ?? en ?? ''
    if (lang === 'ja') return ja ?? en ?? ''
    if (lang === 'zh') return zh ?? en ?? ''
    return en ?? ''
  }

  function formatBirthday(mmdd?: string): string {
    if (!mmdd) return ''
    const [m, d] = mmdd.split('/').map(Number)
    if (!m || !d) return mmdd
    const date = new Date(2000, m - 1, d)
    if (lang === 'ja') return `${m}月${d}日`
    if (lang === 'zh') return `${m}月${d}日`
    const locale = lang === 'pt' ? 'pt-BR' : 'en-US'
    return date.toLocaleDateString(locale, { month: 'short', day: 'numeric' })
  }

  function localeTalent(i: number): TalentLocale | undefined {
    if (isTraveler) return undefined
    const arr = lang === 'pt' ? ch.talentsPt : lang === 'ja' ? ch.talentsJa : lang === 'zh' ? ch.talentsZh : undefined
    return arr?.[i]
  }

  function localeConstellation(i: number): TalentLocale | undefined {
    const arr = lang === 'pt' ? ch.constellationsPt : lang === 'ja' ? ch.constellationsJa : lang === 'zh' ? ch.constellationsZh : undefined
    return arr?.[i]
  }

  const localName = entityName(ch.name, ch.namePt, ch.nameJa, ch.nameZh)
  const localDesc = ch.description
    ? entityName(ch.description, ch.descriptionPt, ch.descriptionJa, ch.descriptionZh)
    : undefined

  const escapeRegExp = (string: string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

  function resolveChip(mat: { itemSlug?: string; name: string; quantity: number }, index: number, inline = false) {
    const resolved = materials.find((m: any) => m.slug === mat.itemSlug || m.name === mat.name)
    const itemData: ItemData | undefined = resolved ? {
      kind: 'item', slug: resolved.slug,
      name: resolved.name, namePt: resolved.namePt, nameJa: resolved.nameJa, nameZh: resolved.nameZh,
      thumbnail: resolved.thumbnail,
      description: resolved.description, descriptionPt: resolved.descriptionPt,
      descriptionJa: resolved.descriptionJa, descriptionZh: resolved.descriptionZh,
      droppedBy: resolved.droppedBy?.map((d: any) => {
        const mob = mobs.find((m: any) => m.slug === d.mobSlug)
        return {
          dropRate: d.dropRate,
          mob: mob
            ? { name: mob.name, namePt: mob.namePt, nameJa: mob.nameJa, nameZh: mob.nameZh, thumbnail: mob.thumbnail }
            : { name: d.mobSlug },
        }
      }),
    } : undefined
    return <ItemChip key={`${mat.itemSlug ?? mat.name}-${index}`} name={mat.name} index={index} item={itemData} qty={String(mat.quantity)} inlineMode={inline} />
  }

  function buildTotal(phases: PhaseGroup[]) {
    const mora = phases.reduce((s, p) => s + (p.mora ?? 0), 0)
    const map = new Map<string, { name: string; quantity: number; itemSlug?: string }>()
    phases.forEach(p => p.materials.forEach(m => {
      const key = m.itemSlug ?? m.name
      const ex = map.get(key)
      if (ex) ex.quantity += m.quantity
      else map.set(key, { ...m })
    }))
    return { mora, mats: Array.from(map.values()) }
  }

  function renderMatTable(
    phases: PhaseGroup[],
    phaseLabel: (p: PhaseGroup) => string,
    totalLabel: string,
  ) {
    const { mora: totalMora, mats: totalMats } = buildTotal(phases)
    return (
      <div className={styles.matTableWrap}>
        <table className={styles.matTable}>
          <thead>
            <tr>
              <th className={styles.matPhaseCol}>{t(UI.char_phase)}</th>
              <th className={styles.matMoraCol}>Mora</th>
              <th className={styles.matChipsCol}>{t(UI.char_materials)}</th>
            </tr>
          </thead>
          <tbody>
            {phases.map((phase, i) => (
              <tr key={i}>
                <td className={styles.matPhaseCol}>{phaseLabel(phase)}</td>
                <td className={styles.matMoraCol}>
                  <div className={styles.moraCellCenter}>
                    <ItemChip name="Mora" index={0} item={moraItemData} inlineMode qty={phase.mora.toLocaleString()} />
                  </div>
                </td>
                <td className={styles.matChipsCol}>
                  <div className={styles.matChips}>
                    {phase.materials.length === 0
                      ? <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                      : phase.materials.map((mat, j) => resolveChip(mat, j, true))}
                  </div>
                </td>
              </tr>
            ))}
            <tr className={styles.matTotalRow}>
              <td className={styles.matPhaseCol}>{totalLabel}</td>
              <td className={styles.matMoraCol}>
                <div className={styles.moraCellCenter}>
                  <ItemChip name="Mora" index={0} item={moraItemData} inlineMode qty={totalMora.toLocaleString()} />
                </div>
              </td>
              <td className={styles.matChipsCol}>
                <div className={styles.matChips}>
                  {totalMats.map((mat, j) => resolveChip(mat, j, true))}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    )
  }

  const renderAscensionCell = (val: string, isLastCol: boolean) => {
    if (!isLastCol || !materials?.length) return val;
    let elements: React.ReactNode[] = [val];
    const sortedMats = [...materials].sort((a, b) => b.name.length - a.name.length);

    sortedMats.forEach(mat => {
      elements = elements.flatMap(el => {
        if (typeof el !== 'string') return el;
        const regex = new RegExp(`(${escapeRegExp(mat.name)})\\s*([\\d,]+)?`, 'gi');
        const parts = el.split(regex);
        const newEl: React.ReactNode[] = [];

        for (let i = 0; i < parts.length; i += 3) {
          if (parts[i]) newEl.push(parts[i]);

          if (i + 1 < parts.length && parts[i + 1]) {
            const qty = parts[i + 2];
            const mappedMat: ItemData = {
              kind: 'item',
              slug: mat.slug ?? mat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              name: mat.name,
              namePt: mat.namePt, nameJa: mat.nameJa, nameZh: mat.nameZh,
              thumbnail: mat.thumbnail,
              description: mat.description, descriptionPt: mat.descriptionPt,
              descriptionJa: mat.descriptionJa, descriptionZh: mat.descriptionZh,
              droppedBy: mat.droppedBy?.map((d: any) => {
                const mob = mobsMap.get(d.mobSlug)
                return {
                  dropRate: d.dropRate,
                  mob: mob
                    ? { name: mob.name, namePt: mob.namePt, nameJa: mob.nameJa, nameZh: mob.nameZh, thumbnail: mob.thumbnail }
                    : { name: d.mobSlug.split('-').map((x: string) => x.charAt(0).toUpperCase() + x.slice(1)).join(' ') },
                }
              })
            }

            newEl.push(
              <ItemChip
                key={`${mat.slug}-${i}`}
                name={mat.name}
                index={i}
                item={mappedMat}
                inlineMode
                qty={qty}
              />
            );
          }
        }
        return newEl;
      });
    });

    return <span className={styles.matCellWrap}>{elements}</span>;
  }

  const statGrid = ch.statTable?.map(row => [row.label, ...row.values]) || [];
  const cellSpans = statGrid.map(row => row.map(() => 1));

  if (statGrid.length > 0) {
    for (let r = 1; r < statGrid.length; r++) {
      if (statGrid[r][0] !== '') {
        let subRowsCount = 0;
        for (let nextR = r + 1; nextR < statGrid.length; nextR++) {
          if (statGrid[nextR][0] === '') subRowsCount++;
          else break;
        }

        if (subRowsCount > 0) {
          for (let c = 0; c < statGrid[r].length; c++) {
            let allEmpty = true;
            for (let nextR = r + 1; nextR <= r + subRowsCount; nextR++) {
              if (statGrid[nextR][c] !== '') {
                allEmpty = false; break;
              }
            }
            if (allEmpty) {
              cellSpans[r][c] = 1 + subRowsCount;
              for (let nextR = r + 1; nextR <= r + subRowsCount; nextR++) {
                cellSpans[nextR][c] = 0;
              }
            }
          }
        }
      }
    }
  }

  function renderTeamChar(name: string, idx: number) {
    const char = charMap.get(name.toLowerCase().trim())
    const charElColor = char ? (ELEMENT_COLORS[char.element] ?? '#888') : '#888'
    const displayName = char
      ? entityName(char.name, char.namePt, char.nameJa, char.nameZh)
      : name

    const avatar = (
      <>
        <div
          className={styles.teamCharAvatar}
          style={{ '--el-col': charElColor } as React.CSSProperties}
        >
          {char?.thumbnail ? (
            <Image
              src={char.thumbnail}
              alt={displayName}
              fill
              sizes="48px"
              className={styles.teamCharAvatarImg}
            />
          ) : (
            <span className={styles.teamCharAvatarFallback}>
              {displayName.charAt(0)}
            </span>
          )}
        </div>
        <span className={styles.teamCharName}>{displayName}</span>
        <div className={styles.teamCharTooltip}>
          {char?.thumbnail && (
            <div className={styles.teamCharTooltipThumb}>
              <Image src={char.thumbnail} alt={displayName} fill sizes="40px" style={{ objectFit: 'cover' }} />
            </div>
          )}
          <div className={styles.teamCharTooltipInfo}>
            <span className={styles.teamCharTooltipName}>{displayName}</span>
            {char && (
              <span className={styles.teamCharTooltipMeta}>
                <span className={styles.teamCharTooltipEl} style={{ color: charElColor }}>
                  {char.element}
                </span>
                <span
                  className={styles.teamCharTooltipStars}
                  style={{ color: char.rarity === 5 ? 'var(--color-gold)' : '#8b7bc8' }}
                >
                  {'★'.repeat(char.rarity)}
                </span>
              </span>
            )}
          </div>
        </div>
      </>
    )

    if (char) {
      return (
        <Link key={idx} href={`/characters/${char.slug}`} className={styles.teamCharChip}>
          {avatar}
        </Link>
      )
    }
    return (
      <div key={idx} className={styles.teamCharChip}>
        {avatar}
      </div>
    )
  }

  const CHAR_PHASE_LABELS = ['20+', '40+', '50+', '60+', '70+', '80+']

  const EVOLVE_ASC_LABELS = [
    t({ en: 'Start (Lv. 1)',   pt: 'Início (Nv. 1)',   ja: '初期（Lv.1）',        zh: '初始（1级）'  }),
    t({ en: 'Ph. 1 (Lv. 40)', pt: 'Fase 1 (Nv. 40)', ja: 'フェーズ1（Lv.40）',   zh: '阶段1（40级）' }),
    t({ en: 'Ph. 2 (Lv. 50)', pt: 'Fase 2 (Nv. 50)', ja: 'フェーズ2（Lv.50）',   zh: '阶段2（50级）' }),
    t({ en: 'Ph. 3 (Lv. 60)', pt: 'Fase 3 (Nv. 60)', ja: 'フェーズ3（Lv.60）',   zh: '阶段3（60级）' }),
    t({ en: 'Ph. 4 (Lv. 70)', pt: 'Fase 4 (Nv. 70)', ja: 'フェーズ4（Lv.70）',   zh: '阶段4（70级）' }),
    t({ en: 'Ph. 5 (Lv. 80)', pt: 'Fase 5 (Nv. 80)', ja: 'フェーズ5（Lv.80）',   zh: '阶段5（80级）' }),
    t({ en: 'Ph. 6 (Lv. 90)', pt: 'Fase 6 (Nv. 90)', ja: 'フェーズ6（Lv.90）',   zh: '阶段6（90级）' }),
  ]

  const evolveCost = (() => {
    const sections: PhaseGroup[] = []
    if (ch.ascensionPhases && evolveAscTo > evolveAscFrom) {
      sections.push(...ch.ascensionPhases.slice(evolveAscFrom, evolveAscTo))
    }
    combatTalents.forEach((_, i) => {
      if (!(evolveSkillEnabled[i] ?? true)) return
      const from = evolveSkillFroms[i] ?? 1
      const to   = evolveSkillTos[i]  ?? 1
      if (effectiveTalentCosts.length > 0 && to > from) {
        sections.push(...effectiveTalentCosts.slice(from - 1, to - 1))
      }
    })
    return buildTotal(sections)
  })()

  const mergedStatsRows = (() => {
    if (!ch.statTable?.length) return null
    const levelRow = ch.statTable.find(r => r.label === 'Level') ?? ch.statTable[0]
    const statDataRows = ch.statTable.filter(r => r !== levelRow)
    if (!statDataRows.length) return null
    const levelLabels: string[] = levelRow.values

    const phaseByLabel = new Map<string, PhaseGroup>()
    ;(ch.ascensionPhases ?? []).forEach((p, i) => {
      const label = CHAR_PHASE_LABELS[i]
      if (label) phaseByLabel.set(label, p)
    })

    return levelLabels.map((lvl, colIdx) => {
      const phase = phaseByLabel.get(lvl)
      return { lvl, colIdx, phase, stats: statDataRows.map(r => r.values[colIdx] ?? '—'), statLabels: statDataRows.map(r => r.label) }
    })
  })()

  const hasEvolveData = (ch.ascensionPhases?.length ?? 0) > 0 || effectiveTalentCosts.length > 0

  const tabs: { key: TabKey; label: LangMap }[] = [
    { key: 'overview',    label: UI.char_tab_overview      },
    { key: 'stats',       label: UI.char_tab_stats         },
    { key: 'talentos',    label: UI.char_tab_talents       },
    ...(ch.constellations?.length ? [{ key: 'constelacoes' as TabKey, label: UI.char_tab_constellations }] : []),
    { key: 'materiais',   label: UI.char_tab_materials     },
    ...(effectiveBuilds.length ? [{ key: 'builds' as TabKey, label: UI.char_tab_builds }] : []),
    ...(hasEvolveData ? [{ key: 'evolve' as TabKey, label: UI.char_tab_evolve }] : []),
  ]

  const MOBILE_LABELS: Record<TabKey, LangMap> = {
    overview:     { en: 'Info',    pt: 'Info',    ja: '概要',   zh: '概览'  },
    stats:        { en: 'Stats',   pt: 'Stats',   ja: '属性',   zh: '属性'  },
    talentos:     { en: 'Skills',  pt: 'Skills',  ja: '天賦',   zh: '天赋'  },
    constelacoes: { en: 'Cons.',   pt: 'Cons.',   ja: '命座',   zh: '命座'  },
    materiais:    { en: 'Mats.',   pt: 'Mats.',   ja: '素材',   zh: '素材'  },
    builds:       { en: 'Builds',  pt: 'Builds',  ja: 'ビルド', zh: '配装'  },
    evolve:       { en: 'Evolve',  pt: 'Evoluir', ja: '育成',   zh: '培养'  },
  }

  const TAB_ICONS: Record<TabKey, React.ReactNode> = {
    overview:     <CharacterIcon className={styles.tabIcon} />,
    stats:        <TierListIcon  className={styles.tabIcon} />,
    talentos:     <SparkleIcon   className={styles.tabIcon} />,
    constelacoes: <HexagonIcon   className={styles.tabIcon} strokeWidth={1.75} />,
    materiais:    <GemIcon       className={styles.tabIcon} />,
    builds:       <WeaponIcon    className={styles.tabIcon} />,
    evolve:       <ArrowUpIcon   className={styles.tabIcon} />,
  }

  const galleryItems = [
    displayThumbnail ? { src: displayThumbnail, label: t({ pt: 'Retrato', en: 'Portrait', ja: 'サムネイル', zh: '头像' }), file: `${ch.slug}${isTraveler ? `-${activeGender}` : ''}-thumbnail`, wide: false } : null,
    displaySplash    ? { src: displaySplash,    label: t({ pt: 'Arte Splash', en: 'Splash Art', ja: 'スプラッシュアート', zh: '立绘' }), file: `${ch.slug}${isTraveler ? `-${activeGender}` : ''}-splash`, wide: true } : null,
    ...(ch.galleryImages ?? []).filter(Boolean).map((src, i) => ({
      src,
      label: t({ pt: `Promo ${i + 1}`, en: `Promo ${i + 1}`, ja: `プロモ${i + 1}`, zh: `宣传图${i + 1}` }),
      file: `${ch.slug}-promo-${i + 1}`,
      wide: true,
    })),
  ].filter(Boolean) as { src: string; label: string; file: string; wide: boolean }[]

  function scrollGallery(dir: 1 | -1) {
    const track = galleryTrackRef.current
    if (!track) return
    track.scrollBy({ left: dir * track.clientWidth * 0.85, behavior: 'smooth' })
  }

  function resolveCraftEquiv(name: string, qty: number): string {
    const localMat = (englishName: string) => {
      const r = materials.find((m: any) => m.name === englishName)
      return r ? entityName(r.name, r.namePt, r.nameJa, r.nameZh) : englishName
    }

    const GEM_TIERS = ['Sliver', 'Fragment', 'Chunk', 'Gemstone']
    const gemMatch = name.match(/^(.+?)\s+(Sliver|Fragment|Chunk|Gemstone)$/)
    if (gemMatch) {
      const family = gemMatch[1]
      const tierIdx = GEM_TIERS.indexOf(gemMatch[2])
      const parts: string[] = []
      for (let i = tierIdx - 1; i >= 0; i--) {
        parts.push(`${qty * Math.pow(3, tierIdx - i)}× ${localMat(`${family} ${GEM_TIERS[i]}`)}`)
      }
      return parts.join(' · ')
    }

    const BOOK_PREFIXES = ['Teachings of', 'Guide to', 'Philosophies of']
    const bookMatch = name.match(/^(Teachings of|Guide to|Philosophies of)\s+(.+)$/)
    if (bookMatch) {
      const series = bookMatch[2]
      const tierIdx = BOOK_PREFIXES.indexOf(bookMatch[1])
      const parts: string[] = []
      for (let i = tierIdx - 1; i >= 0; i--) {
        parts.push(`${qty * Math.pow(3, tierIdx - i)}× ${localMat(`${BOOK_PREFIXES[i]} ${series}`)}`)
      }
      return parts.join(' · ')
    }

    return ''
  }

  function generatePDF() {
    if (evolveCost.mora === 0 && evolveCost.mats.length === 0) return

    const origin = window.location.origin
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    const imgTag = (thumb: string | undefined) =>
      thumb ? `<img src="${origin}${esc(thumb)}" width="22" height="22" class="mat-img" alt="" />` : '<span class="mat-img-placeholder"></span>'

    const upgradeLines: string[] = []
    if (evolveAscTo > evolveAscFrom) {
      upgradeLines.push(`${esc(t(UI.char_asc_mats))}: ${esc(EVOLVE_ASC_LABELS[evolveAscFrom])} → ${esc(EVOLVE_ASC_LABELS[evolveAscTo])}`)
    }
    combatTalents.forEach((tal, i) => {
      if (!(evolveSkillEnabled[i] ?? true)) return
      const from = evolveSkillFroms[i] ?? 1
      const to   = evolveSkillTos[i]  ?? 10
      if (to <= from) return
      const talName = (isTraveler ? undefined : localeTalent(i))?.name ?? tal.name ?? `Skill ${i + 1}`
      upgradeLines.push(`${esc(talName)}: Lv. ${from} → Lv. ${to}`)
    })

    const matRows: string[] = []
    if (evolveCost.mora > 0) {
      matRows.push(`
        <tr class="mora-row">
          <td class="mat-name">${imgTag(moraMat?.thumbnail)}Mora</td>
          <td class="num">${evolveCost.mora.toLocaleString()}</td>
          <td></td>
          <td class="check"></td>
          <td class="check"></td>
        </tr>`)
    }
    evolveCost.mats.forEach(mat => {
      const resolved = materials.find((m: any) => m.slug === mat.itemSlug || m.name === mat.name)
      const dispName = resolved
        ? entityName(resolved.name, resolved.namePt, resolved.nameJa, resolved.nameZh)
        : mat.name
      const equiv = resolveCraftEquiv(mat.name, mat.quantity)
      matRows.push(`
        <tr${equiv ? ' class="craft-row"' : ''}>
          <td class="mat-name">${imgTag(resolved?.thumbnail)}${esc(dispName)}</td>
          <td class="num">${mat.quantity}</td>
          <td class="equiv">${equiv ? esc(equiv) : ''}</td>
          <td class="check"></td>
          <td class="check"></td>
        </tr>`)
    })

    const sectionLabel = (k: string) => esc(t({
      en: k === 'upgrades' ? 'Upgrades Selected'       : 'Materials Checklist',
      pt: k === 'upgrades' ? 'Upgrades Selecionados'   : 'Checklist de Materiais',
      ja: k === 'upgrades' ? '育成内容'                : '素材チェックリスト',
      zh: k === 'upgrades' ? '选择的培养内容'          : '素材清单',
    }))

    const thMat  = esc(t(UI.char_materials))
    const thQty  = esc(t({ en: 'Required', pt: 'Necessário', ja: '必要数', zh: '所需' }))
    const thEquiv= esc(t({ en: 'Lower-tier equivalents (craftable)', pt: 'Equivalentes craftáveis', ja: '下位素材換算', zh: '低阶换算' }))
    const thHave = esc(t({ en: 'Have', pt: 'Tenho', ja: '所持', zh: '已有' }))
    const thNeed = esc(t({ en: 'Still Need', pt: 'Falta', ja: '不足', zh: '还需' }))
    const craftNote = esc(t({
      en: '* 3 lower-tier materials of the same type can be crafted into 1 higher-tier at the Crafting Bench.',
      pt: '* 3 materiais de tier inferior do mesmo tipo podem ser combinados em 1 tier superior na Bancada de Síntese.',
      ja: '* 同種の低ランク素材3個を調合台で高ランク素材1個に変換できます。',
      zh: '* 相同类型低品质素材×3 可在合成台合成为高品质×1。',
    }))

    const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<title>${esc(localName)} — Evolve Checklist</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: system-ui, -apple-system, 'Segoe UI', Arial, sans-serif;
    font-size: 11pt;
    color: #111;
    background: #fff;
    padding: 18mm 15mm 14mm;
  }
  .accent-bar { height: 5px; background: ${elColor}; border-radius: 2px; margin-bottom: 14px; }
  h1 { font-size: 22pt; font-weight: 800; color: #000; line-height: 1.1; margin-bottom: 4px; }
  .subtitle { font-size: 10pt; color: #666; margin-bottom: 22px; letter-spacing: 0.04em; }

  .section { margin-top: 18px; }
  .section-title {
    font-size: 7.5pt; font-weight: 800; text-transform: uppercase;
    letter-spacing: 0.12em; color: ${elColor};
    border-bottom: 2px solid ${elColor};
    padding-bottom: 4px; margin-bottom: 10px;
  }
  .upgrades { list-style: none; padding: 0; }
  .upgrades li {
    font-size: 10pt; line-height: 1.9; padding-left: 14px; position: relative; color: #222;
  }
  .upgrades li::before { content: '•'; position: absolute; left: 0; color: ${elColor}; font-weight: 700; }

  table { width: 100%; border-collapse: collapse; margin-top: 4px; font-size: 10pt; }
  thead th {
    background: #f2f2f2; color: #555;
    font-size: 8pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.09em;
    padding: 7px 9px; text-align: left;
    border: 1px solid #ccc;
  }
  tbody td { padding: 7px 9px; border: 1px solid #ddd; vertical-align: middle; }
  tbody tr:nth-child(even) td { background: #fafafa; }
  tbody tr.mora-row td { color: #9a7820; font-weight: 600; }
  tbody tr.craft-row td { background: #fffbf0 !important; }

  td.num { text-align: right; font-variant-numeric: tabular-nums; width: 72px; white-space: nowrap; }
  td.equiv { font-size: 8.5pt; color: #7a6020; line-height: 1.5; }
  td.check { width: 64px; text-align: center; color: #bbb; }
  td.check::after { content: '___'; font-size: 9pt; letter-spacing: 3px; }
  td.mat-name { display: flex; align-items: center; gap: 8px; }
  .mat-img { width: 22px; height: 22px; object-fit: contain; border-radius: 3px; flex-shrink: 0; }
  .mat-img-placeholder { width: 22px; height: 22px; flex-shrink: 0; display: inline-block; }

  .footer {
    margin-top: 18px; padding-top: 10px;
    border-top: 1px solid #e0e0e0;
    font-size: 8pt; color: #aaa; line-height: 1.6;
  }

  @media print {
    @page { size: A4 portrait; margin: 14mm 12mm; }
    body { padding: 0; }
    .accent-bar { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    thead th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    tbody tr.craft-row td { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .mat-img { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>
  <div class="accent-bar"></div>
  <h1>${esc(localName)}</h1>
  <div class="subtitle">${esc(displayElement)} &nbsp;·&nbsp; ${'★'.repeat(ch.rarity)}</div>

  <div class="section">
    <div class="section-title">${sectionLabel('upgrades')}</div>
    <ul class="upgrades">
      ${upgradeLines.map(l => `<li>${l}</li>`).join('\n      ')}
    </ul>
  </div>

  <div class="section">
    <div class="section-title">${sectionLabel('mats')}</div>
    <table>
      <thead>
        <tr>
          <th>${thMat}</th>
          <th style="text-align:right">${thQty}</th>
          <th>${thEquiv}</th>
          <th style="text-align:center">${thHave}</th>
          <th style="text-align:center">${thNeed}</th>
        </tr>
      </thead>
      <tbody>
        ${matRows.join('\n        ')}
      </tbody>
    </table>
  </div>

  <div class="footer">
    <p>${craftNote}</p>
    <p style="margin-top:4px">teyvat.vitoraltmann.dev</p>
  </div>

  <script>
    window.onload = function() { window.print(); }
  <\/script>
</body>
</html>`

    const win = window.open('', '_blank', 'width=860,height=960,menubar=no,toolbar=no')
    if (!win) return
    win.document.open()
    win.document.write(html)
    win.document.close()
  }

  return (
    <div className={styles.page}>

      {/* ══════════ HERO ══════════ */}
      <section
        className={styles.hero}
        style={{ '--el': elColor } as React.CSSProperties}
        aria-labelledby="char-name"
      >
        <div className={styles.heroBg} aria-hidden="true" />
        <div className={styles.splashGlow} aria-hidden="true" />
        <div className={styles.heroGradient} aria-hidden="true" />
        <div className={styles.heroBottomFade} aria-hidden="true" />

        {displaySplash && (
          <div className={styles.splashOverlay} aria-hidden="true">
            <Image
              src={displaySplash}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 72vw"
              className={styles.splashImg}
              priority
              placeholder="blur"
              blurDataURL={splashBlurDataUrl}
            />
          </div>
        )}

        <div className={`${styles.heroInner} container`}>
          <Link href="/characters" className={styles.back}>
            <ArrowRightIcon size={14} style={{ transform: 'rotate(180deg)' }} />
            {t(UI.char_back)}
          </Link>

          <div className={styles.heroContent}>
            <div className={styles.topRow}>
              <span className={styles.elementChip} style={{ background: `${elColor}20`, color: elColor, border: `1px solid ${elColor}50` }}>
                {displayElement}
              </span>
              <span className={styles.rarityChip} style={{ color: is5Star ? 'var(--color-gold)' : '#8b7bc8' }}>
                {Array.from({ length: ch.rarity }).map((_, i) => <StarIcon key={i} size={13} />)}
              </span>
            </div>

            <h1 id="char-name" className={styles.name}>{localName}</h1>
            {localName !== ch.name && (
              <p className={styles.namePt} style={{ fontSize: '0.85rem', opacity: 0.5 }}>{ch.name}</p>
            )}

            {/* Quick info */}
            <dl className={styles.statRow}>
              {[
                { label: t(UI.char_weapon),   value: WEAPON_TYPE_LABELS[ch.weaponType] ? t(WEAPON_TYPE_LABELS[ch.weaponType]) : ch.weaponType },
                (ch.region || ch.regionPt) && { label: t(UI.char_region),    value: entityName(ch.region, ch.regionPt, ch.regionJa, ch.regionZh) },
                ch.ascensionStat && { label: t(UI.char_ascension), value: ch.ascensionStat },
                (ch.constellation || ch.constellationPt) && { label: t(UI.char_constell), value: entityName(ch.constellation, ch.constellationPt) },
                ch.birthday && { label: t(UI.char_birthday), value: formatBirthday(ch.birthday) },
              ].filter(Boolean).map((s: any) => (
                <div key={s.label} className={styles.statItem}>
                  <dt className={styles.statLabel}>{s.label}</dt>
                  <dd className={styles.statValue}>{s.value}</dd>
                </div>
              ))}
            </dl>

            {/* Traveler element + gender picker */}
            {isTraveler && (
              <div className={styles.travelerPicker}>
                <div className={listStyles.chips}>
                  {ch.variants?.map(v => {
                    const vElColor = ELEMENT_COLORS[v.element] ?? '#888'
                    const isActive = activeElement === v.element.toLowerCase()
                    return (
                      <button
                        key={v.element}
                        className={`${listStyles.chip} ${isActive ? listStyles.chipActive : ''}`}
                        style={isActive ? { background: `color-mix(in srgb, ${vElColor} 15%, var(--color-surface-2))`, borderColor: `color-mix(in srgb, ${vElColor} 50%, var(--color-border))`, color: vElColor } : {}}
                        onClick={() => setElement(v.element.toLowerCase())}
                        aria-pressed={isActive}
                      >
                        {v.element}
                      </button>
                    )
                  })}
                </div>
                <div className={listStyles.chips}>
                  {(['male', 'female'] as const).map(g => (
                    <button
                      key={g}
                      className={`${listStyles.chip} ${activeGender === g ? listStyles.chipActive : ''}`}
                      onClick={() => setGender(g)}
                      aria-pressed={activeGender === g}
                    >
                      {g === 'male' ? 'Aether' : 'Lumine'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ══════════ TAB BAR ══════════ */}
      <div
        className={styles.tabBarWrap}
        style={{ '--el': elColor } as React.CSSProperties}
      >
        <div
          className={styles.tabBar}
          role="tablist"
          aria-label={t(UI.char_sections)}
        >
          {tabs.map(({ key, label }) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              className={`${styles.tab} ${tab === key ? styles.tabActive : ''}`}
              onClick={() => switchTab(key)}
            >
              {TAB_ICONS[key]}
              <span className={styles.tabLabel}>{t(label)}</span>
              <span className={styles.tabLabelShort} aria-hidden="true">{t(MOBILE_LABELS[key])}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ══════════ TAB PANELS ══════════ */}
      <div key={tab} ref={contentRef} className={styles.tabPanel}>

      {/* ══════════ OVERVIEW TAB ══════════ */}
      {tab === 'overview' && (
        <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }}>
          {localDesc && (
            <div className={`${styles.descCard} selectable`}>
              <p className={styles.desc}><RichText text={localDesc} /></p>
              {lang !== 'en' && localDesc !== ch.description && (
                <p className={styles.descEn}>{ch.description}</p>
              )}
            </div>
          )}

          {/* Info chips: region, constellation, ascension stat, birthday */}
          {(ch.region || ch.constellation || ch.ascensionStat || ch.birthday) && (
            <div className={styles.overviewInfoRow} style={{ marginTop: 'var(--space-6)' }}>
              {ch.region && (
                <div className={styles.overviewInfoChip}>
                  <span className={styles.overviewInfoLabel}>{t(UI.char_region)}</span>
                  <span className={styles.overviewInfoValue}>
                    {entityName(ch.region, ch.regionPt, ch.regionJa, ch.regionZh)}
                  </span>
                </div>
              )}
              {ch.constellation && (
                <div className={styles.overviewInfoChip}>
                  <span className={styles.overviewInfoLabel}>{t(UI.char_constell)}</span>
                  <span className={styles.overviewInfoValue}>
                    {entityName(ch.constellation, ch.constellationPt)}
                  </span>
                </div>
              )}
              {ch.ascensionStat && (
                <div className={styles.overviewInfoChip}>
                  <span className={styles.overviewInfoLabel}>{t(UI.char_ascension)}</span>
                  <span className={styles.overviewInfoValue} style={{ color: elColor }}>
                    {ch.ascensionStat}
                  </span>
                </div>
              )}
              {ch.birthday && (
                <div className={styles.overviewInfoChip}>
                  <span className={styles.overviewInfoLabel}>{t(UI.char_birthday)}</span>
                  <span className={styles.overviewInfoValue}>{formatBirthday(ch.birthday)}</span>
                </div>
              )}
            </div>
          )}

          {/* Base stats minicards */}
          {(ch.maxHp || ch.maxAtk || ch.maxDef) && (
            <div style={{ marginTop: 'var(--space-8)' }}>
              <h2 className={styles.sectionTitle} style={{ marginBottom: 'var(--space-4)' }}>{t(UI.char_base_stats)}</h2>
              <div className={styles.statsMinicards}>
                {[
                  { label: 'HP', base: ch.baseHp, max: ch.maxHp },
                  { label: t(UI.char_atk), base: ch.baseAtk, max: ch.maxAtk },
                  { label: t(UI.char_def), base: ch.baseDef, max: ch.maxDef },
                ].filter(s => s.max).map(s => (
                  <div key={s.label} className={styles.statsMinicard}>
                    <p className={styles.statsMinicardLabel}>{s.label}</p>
                    <p className={styles.statsMinicardValue} style={{ color: elColor }}>{s.max?.toLocaleString()}</p>
                    {s.base && <p className={styles.statsMinicardBase}>Lv 1: {s.base?.toLocaleString()}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gallery */}
          {galleryItems.length > 0 && (
            <div style={{ marginTop: 'var(--space-10)' }}>
              <h2 className={styles.sectionTitle} style={{ marginBottom: 'var(--space-5)' }}>
                {t({ pt: 'Galeria', en: 'Gallery', ja: 'ギャラリー', zh: '图库' })}
              </h2>
              <div className={styles.galleryCarousel}>
                {/* Prev arrow */}
                {galleryItems.length > 1 && (
                  <button className={`${styles.galleryArrow} ${styles.galleryArrowPrev}`} onClick={() => scrollGallery(-1)} aria-label="Previous">
                    <ChevronLeftIcon size={20} />
                  </button>
                )}
                {/* Track */}
                <div className={styles.galleryTrack} ref={galleryTrackRef}>
                  {galleryItems.map((item, i) => (
                    <div
                      key={item.file}
                      className={`${styles.gallerySlide} ${item.wide ? styles.gallerySlideWide : ''}`}
                      onClick={() => setLightbox(i)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={e => e.key === 'Enter' && setLightbox(i)}
                      aria-label={`${t({ pt: 'Ver', en: 'View', ja: '見る', zh: '查看' })} ${item.label}`}
                    >
                      <Image src={item.src} alt={item.label} fill sizes={item.wide ? '(max-width: 640px) 90vw, 560px' : '220px'} className={styles.galleryImg} style={{ objectPosition: 'top center' }} />
                      <div className={styles.galleryOverlay}>
                        <span className={styles.galleryLabel} style={{ color: elColor }}>{item.label}</span>
                        <div className={styles.galleryHint}>
                          <SparkleIcon size={11} />
                          {t({ pt: 'Toque para ampliar', en: 'Tap to zoom', ja: 'タップで拡大', zh: '点击放大' })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Next arrow */}
                {galleryItems.length > 1 && (
                  <button className={`${styles.galleryArrow} ${styles.galleryArrowNext}`} onClick={() => scrollGallery(1)} aria-label="Next">
                    <ChevronRightIcon size={20} />
                  </button>
                )}
                {/* Dots */}
                {galleryItems.length > 1 && (
                  <div className={styles.galleryDots}>
                    {galleryItems.map((_, i) => (
                      <button
                        key={i}
                        className={styles.galleryDot}
                        style={lightbox === i ? { background: elColor } : {}}
                        onClick={() => setLightbox(i)}
                        aria-label={galleryItems[i].label}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Lightbox portal */}
          {galleryMounted && lightbox !== null && createPortal(
            <div className={styles.lightboxBackdrop} onClick={() => setLightbox(null)}>
              <div className={styles.lightboxContent} onClick={e => e.stopPropagation()}>
                <div className={styles.lightboxImgWrap}>
                  <Image
                    src={galleryItems[lightbox].src}
                    alt={galleryItems[lightbox].label}
                    fill
                    sizes="100vw"
                    className={styles.lightboxImg}
                    style={{ objectPosition: 'top center' }}
                  />
                </div>
                {/* Close */}
                <button className={styles.lightboxClose} onClick={() => setLightbox(null)} aria-label="Close">
                  <XIcon size={18} />
                </button>
                {/* Prev */}
                {lightbox > 0 && (
                  <button className={`${styles.lightboxNav} ${styles.lightboxNavPrev}`} onClick={() => setLightbox(lightbox - 1)} aria-label="Previous">
                    <ChevronLeftIcon size={22} />
                  </button>
                )}
                {/* Next */}
                {lightbox < galleryItems.length - 1 && (
                  <button className={`${styles.lightboxNav} ${styles.lightboxNavNext}`} onClick={() => setLightbox(lightbox + 1)} aria-label="Next">
                    <ChevronRightIcon size={22} />
                  </button>
                )}
                {/* Footer */}
                <div className={styles.lightboxFooter}>
                  <div className={styles.lightboxMeta}>
                    <span className={styles.lightboxLabel} style={{ color: elColor }}>{galleryItems[lightbox].label}</span>
                    <span className={styles.lightboxCount}>{lightbox + 1} / {galleryItems.length}</span>
                  </div>
                  <button className={styles.lightboxDlBtn} onClick={() => downloadMedia(galleryItems[lightbox].src, galleryItems[lightbox].file)}>
                    <DownloadIcon size={14} strokeWidth={2.5} />
                    {t({ pt: 'Baixar', en: 'Download', ja: 'DL', zh: '下载' })}
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}

        </div>
      )}

      {/* ══════════ STATS TAB ══════════ */}
      {tab === 'stats' && (
        <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)', '--el': elColor } as React.CSSProperties}>
          <h2 className={styles.sectionTitle} style={{ marginBottom: 'var(--space-6)' }}>{t(UI.char_asc_stats)}</h2>

          {mergedStatsRows ? (() => {
            const statLabels = mergedStatsRows[0].statLabels
            const hasAscCols = mergedStatsRows.some(r => r.phase)
            const ascTotal = hasAscCols ? buildTotal(ch.ascensionPhases!) : null
            return (
              <div className={styles.mergedStatsWrap}>
                <table className={styles.mergedStatsTable}>
                  <thead>
                    <tr>
                      <th className={styles.mergedLevelCol}>{t(UI.char_level)}</th>
                      {statLabels.map((lbl, idx) => (
                        <th key={idx} className={styles.mergedStatCol}>{lbl}</th>
                      ))}
                      {hasAscCols && <th className={styles.mergedMoraCol}>Mora</th>}
                      {hasAscCols && <th className={styles.mergedMatsCol}>{t(UI.char_materials)}</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {mergedStatsRows.map(({ lvl, colIdx, phase, stats }) => {
                      const isAsc = !!phase
                      return (
                        <tr key={colIdx} className={isAsc ? styles.mergedAscRow : styles.mergedRegRow}>
                          <td className={styles.mergedLevelCol}>Lv. {lvl}</td>
                          {stats.map((val, si) => (
                            <td key={si} className={styles.mergedStatCol}>{val}</td>
                          ))}
                          {hasAscCols && (
                            isAsc && phase ? (
                              <>
                                <td className={styles.mergedMoraCol}>
                                  <div className={styles.moraCellCenter}>
                                    <ItemChip name="Mora" index={0} item={moraItemData} inlineMode qty={phase.mora.toLocaleString()} />
                                  </div>
                                </td>
                                <td className={styles.mergedMatsCol}>
                                  <div className={styles.mergedChipRow}>
                                    {phase.materials.length === 0
                                      ? <span className={styles.mergedEmptyCell}>—</span>
                                      : phase.materials.map((mat, j) => resolveChip(mat, j, true))}
                                  </div>
                                </td>
                              </>
                            ) : (
                              <>
                                <td className={styles.mergedEmptyCell} />
                                <td className={styles.mergedEmptyCell} />
                              </>
                            )
                          )}
                        </tr>
                      )
                    })}
                    {ascTotal && (
                      <tr className={styles.mergedTotalRow}>
                        <td className={styles.mergedLevelCol}>{t(UI.char_total_lv90)}</td>
                        <td colSpan={statLabels.length} />
                        <td className={styles.mergedMoraCol}>
                          <div className={styles.moraCellCenter}>
                            <ItemChip name="Mora" index={0} item={moraItemData} inlineMode qty={ascTotal.mora.toLocaleString()} />
                          </div>
                        </td>
                        <td className={styles.mergedMatsCol}>
                          <div className={styles.mergedChipRow}>
                            {ascTotal.mats.map((mat, j) => resolveChip(mat, j, true))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )
          })() : (
            <p style={{ color: 'var(--text-muted)' }}>{t(UI.char_no_stats)}</p>
          )}
        </div>
      )}

      {/* ══════════ TALENTS TAB ══════════ */}
      {tab === 'talentos' && effectiveTalents.length > 0 && (
        <section className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }} aria-labelledby="talents-h">
          <h2 id="talents-h" className={styles.sectionTitle}>{t(UI.char_tab_talents)}</h2>

          <div className={styles.talentsGrid}>
            {effectiveTalents.map((talent, i) => {
              const loc = localeTalent(i)
              const localName = loc?.name ?? talent.name ?? ''
              const localDesc = loc?.description || talent.description || ''
              const type = talent.type ?? 'Passive'
              const isCombat = type !== 'Passive'
              return (
                <div key={i} className={styles.talentCard} data-type={type} style={isCombat ? { '--el': elColor } as React.CSSProperties : undefined}>
                  <div className={styles.talentMeta}>
                    {talent.icon && (
                      <div className={styles.talentIconWrap}>
                        <Image src={talent.icon} alt={localName} fill sizes="40px" className={styles.talentIcon} />
                      </div>
                    )}
                    <div>
                      <span className={styles.talentType} data-type={type}>{type}</span>
                      <h3 className={styles.talentName}>{localName}</h3>
                    </div>
                  </div>
                  {talent.videoUrl && (
                    <video
                      src={talent.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className={styles.talentVideo}
                      aria-label={localName}
                    />
                  )}
                  {localDesc && (
                    <div className={`${styles.talentDesc} selectable`}>
                      <ReactMarkdown components={richMdComponents}>{localDesc}</ReactMarkdown>
                    </div>
                  )}
                  {(talent.table?.length ?? 0) > 0 && (
                    <details className={styles.talentTableWrap}>
                      <summary className={styles.talentTableSummary}>
                        <ChevronDownIcon size={13} className={styles.summaryChevron} strokeWidth={2.5} />
                        {t(UI.char_view_skill)}
                      </summary>
                      <div className={styles.talentTableInner}>
                        <table className={styles.talentTable}>
                          <thead>
                            <tr className={styles.talentLevelRow}>
                              <th className={styles.talentTableLabel}>{t(UI.char_level)}</th>
                              {Array.from({ length: 15 }, (_, ci) => (
                                <th key={ci} className={ci >= 10 ? styles.talentColConst : ''}>{ci + 1}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {talent.table!.map((row, rIdx) => (
                              <tr key={rIdx}>
                                <td className={styles.talentTableLabel}>{row.label}</td>
                                {row.values.map((val, cIdx) => (
                                  <td key={cIdx} className={cIdx >= 10 ? styles.talentColConst : ''}>{val}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {tab === 'talentos' && effectiveTalents.length === 0 && (
        <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }}>
          <p style={{ color: 'var(--text-muted)' }}>{t(UI.char_no_talents)}</p>
        </div>
      )}

      {/* ══════════ MATERIALS TAB ══════════ */}
      {tab === 'materiais' && (
        <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)', '--el': elColor } as React.CSSProperties}>

          {/* ── Ascension Materials ── */}
          <section aria-labelledby="asc-mats-h">
            <h2 id="asc-mats-h" className={styles.sectionTitle}>{t(UI.char_asc_mats)}</h2>
            <p className={styles.sectionSub}>{t(UI.char_asc_cost)}</p>
            {(ch.ascensionPhases?.length ?? 0) > 0 ? (
              renderMatTable(
                ch.ascensionPhases!,
                p => t(`Fase ${p.phase}`, `Ph. ${p.phase}`),
                t(UI.char_total_lv90),
              )
            ) : (ch.ascensionMaterials?.length ?? 0) > 0 ? (
              <div className={styles.weaponList}>
                {ch.ascensionMaterials!.map((mat, i) => resolveChip(mat, i))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>{t(UI.char_no_asc_mats)}</p>
            )}
          </section>

          {/* ── Talent Materials ── */}
          {(effectiveTalentCosts.length > 0 || effectiveTalentMats.length > 0) && (
            <section aria-labelledby="tal-mats-h" style={{ marginTop: 'var(--space-10)' }}>
              <h2 id="tal-mats-h" className={styles.sectionTitle}>{t(UI.char_talent_mats)}</h2>
              <p className={styles.sectionSub}>{t(UI.char_cost_per_lvl)}</p>
              {effectiveTalentCosts.length > 0 ? (
                renderMatTable(
                  effectiveTalentCosts,
                  e => t(`Nv. ${e.level}`, `Lv. ${e.level}`),
                  t(UI.char_total_lv10),
                )
              ) : (
                <div className={styles.weaponList}>
                  {effectiveTalentMats.map((mat, i) => resolveChip(mat, i))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* ══════════ CONSTELLATIONS TAB ══════════ */}
      {tab === 'constelacoes' && (ch.constellations?.length ?? 0) > 0 && (
        <section
          className="container"
          style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }}
          aria-labelledby="cons-h"
        >
          <h2 id="cons-h" className={styles.sectionTitle}>{t(UI.char_tab_constellations)}</h2>
          {ch.constellation && (
            <p className={styles.sectionSub} style={{ marginBottom: 0 }}>
              {entityName(ch.constellation, ch.constellationPt)}
            </p>
          )}

          {/* ── Hexagonal display ── */}
          <div className={styles.consHexWrap}>
            <div className={styles.consHex}>

              {/* Background SVG: glow + dashed ring + hex lines + radial spokes */}
              <svg
                className={styles.consHexSvg}
                viewBox="0 0 100 100"
                preserveAspectRatio="xMidYMid meet"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id={`cg-${ch.slug}`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%"   stopColor={elColor} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={elColor} stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="50" cy="50" r="48" fill={`url(#cg-${ch.slug})`} />
                <circle cx="50" cy="50" r="38" fill="none" stroke={`${elColor}30`} strokeWidth="0.4" strokeDasharray="2 3" />
                <circle cx="50" cy="50" r="5"  fill={`${elColor}30`} />
                {/* Hex perimeter */}
                {([[50,11,84,31],[84,31,84,69],[84,69,50,89],[50,89,16,69],[16,69,16,31],[16,31,50,11]] as [number,number,number,number][]).map(([x1,y1,x2,y2],li) => (
                  <line key={li} x1={x1} y1={y1} x2={x2} y2={y2} stroke={`${elColor}45`} strokeWidth="0.6" />
                ))}
                {/* Spokes to center */}
                {([[50,11],[84,31],[84,69],[50,89],[16,69],[16,31]] as [number,number][]).map(([x,y],si) => (
                  <line key={`s${si}`} x1="50" y1="50" x2={x} y2={y} stroke={`${elColor}18`} strokeWidth="0.4" strokeDasharray="1.5 2.5" />
                ))}
              </svg>

              {/* Constellation nodes */}
              {ch.constellations!.map((cons, i) => {
                const loc = localeConstellation(i)
                const name = loc?.name ?? cons.name
                const isActive = selectedCons === i
                return (
                  <button
                    key={i}
                    className={`${styles.consNode} ${isActive ? styles.consNodeActive : ''}`}
                    style={{ left: HEX_POS[i].left, top: HEX_POS[i].top, '--el': elColor } as React.CSSProperties}
                    onClick={() => setSelectedCons(i)}
                    aria-label={`C${i + 1}: ${name}`}
                    aria-pressed={isActive}
                  >
                    <div className={styles.consIconWrap}>
                      {cons.icon
                        ? <Image src={cons.icon} alt={name} fill sizes="52px" className={styles.consIcon} />
                        : <span className={styles.consIconFallback} />
                      }
                    </div>
                    <span className={styles.consNum}>C{i + 1}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── Selected constellation detail ── */}
          {(() => {
            const cons = ch.constellations![selectedCons]
            if (!cons) return null
            const loc = localeConstellation(selectedCons)
            const name = loc?.name ?? cons.name
            const desc = (loc?.description ?? cons.description ?? '').replace(/<[^>]+>/g, '')
            return (
              <div key={selectedCons} className={styles.consDetail} style={{ '--el': elColor } as React.CSSProperties}>
                <div className={styles.consDetailIcon}>
                  {cons.icon && <Image src={cons.icon} alt={name} fill sizes="72px" className={styles.consDetailImg} />}
                </div>
                <div className={styles.consDetailInfo}>
                  <span className={styles.consDetailNum}>C{selectedCons + 1}</span>
                  <h3 className={styles.consDetailName}>{name}</h3>
                  {desc && <p className={`${styles.consDetailDesc} selectable`}><RichText text={desc} /></p>}
                </div>
              </div>
            )
          })()}
        </section>
      )}

      {/* ══════════ BUILDS TAB ══════════ */}
      {tab === 'builds' && effectiveBuilds.length > 0 && (() => {
        const builds = effectiveBuilds
        const build = builds[selectedBuild] ?? builds[0]

        function resolveArtifact(aName: string): ItemData | undefined {
          const matched = artifactMap.get(cleanForLookup(aName))
          if (!matched) return undefined
          return {
            kind: 'artifact', slug: matched.slug, name: matched.name,
            namePt: matched.namePt, nameJa: matched.nameJa, nameZh: matched.nameZh,
            rarity: 5, thumbnail: matched.thumbnail,
            set2Bonus: matched.set2Bonus, set2BonusPt: matched.set2BonusPt,
            set4Bonus: matched.set4Bonus, set4BonusPt: matched.set4BonusPt,
          }
        }

        const renderArtifactBlock = (b: BuildData) => {
          if (!(b.artifacts?.length)) return null

          // "Set A" = 4pc, "Set A|Set B" = 2+2 combo, multiple entries = OR options
          type ArtOpt = { type: '4pc' | '2+2'; sets: string[] }
          const options: ArtOpt[] = b.artifacts.map(entry =>
            entry.includes('|')
              ? { type: '2+2' as const, sets: entry.split('|').map(s => s.trim()) }
              : { type: '4pc' as const, sets: [entry] }
          )

          const badgeStyle4pc = { background: 'rgba(200,168,90,0.15)', color: 'var(--color-gold)', borderColor: 'rgba(200,168,90,0.4)' }
          const badgeStyle2p2 = { background: 'rgba(91,141,238,0.15)', color: '#5b8dee', borderColor: 'rgba(91,141,238,0.4)' }

          return (
            <div className={styles.buildBlock}>
              <p className={styles.blockLabel}>{t(UI.char_artifacts)}</p>
              <div className={styles.artifactOptions}>
                {options.map((opt, idx) => (
                  <Fragment key={idx}>
                    {idx > 0 && (
                      <div className={styles.artifactOptionSep}>
                        {t({ en: 'or', pt: 'ou', ja: 'または', zh: '或' })}
                      </div>
                    )}
                    <div>
                      <div style={{ marginBottom: 'var(--space-1)' }}>
                        <span className={styles.setbadge} style={opt.type === '4pc' ? badgeStyle4pc : badgeStyle2p2}>
                          {opt.type}
                        </span>
                      </div>
                      {opt.type === '4pc' ? (
                        <div className={styles.weaponList}>
                          {opt.sets.map((aName, j) => (
                            <ItemChip key={j} name={aName} index={j} item={resolveArtifact(aName)} />
                          ))}
                        </div>
                      ) : (
                        <div className={styles.twoTwoGrid}>
                          {opt.sets.map((aName, j) => (
                            <div key={j} className={styles.twoTwoSlot}>
                              <span className={styles.twoTwoLabel}>2pc</span>
                              <ItemChip name={aName} index={j} item={resolveArtifact(aName)} />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          )
        }

        return (
          <section className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }} aria-labelledby="builds-h">
            <h2 id="builds-h" className={styles.sectionTitle}>{t(UI.char_rec_builds)}</h2>
            <p className={styles.sectionSub}>{t(UI.char_builds_sub)}</p>

            {/* ── Build selector (only when > 1 build) ── */}
            {builds.length > 1 && (
              <div className={styles.buildSelector} role="tablist">
                {builds.map((b, i) => (
                  <button
                    key={i}
                    role="tab"
                    aria-selected={selectedBuild === i}
                    className={`${styles.buildSelectorTab} ${selectedBuild === i ? styles.buildSelectorTabActive : ''}`}
                    onClick={() => setSelectedBuild(i)}
                  >
                    {i === 0 && <span className={styles.buildTabBis}>BIS</span>}
                    {t(b.namePt, b.name)}
                  </button>
                ))}
              </div>
            )}

            {/* ── Build panel ── */}
            <div key={selectedBuild} className={styles.buildPanel}>

              {/* Header — shown for single-build characters */}
              {builds.length === 1 && (
                <div className={styles.buildPanelHead}>
                  <span className={styles.bestBadge}>Best In Slot</span>
                  {build.name && <h3 className={styles.buildName}>{t(build.namePt, build.name)}</h3>}
                </div>
              )}

              {/* Two-column grid */}
              <div className={styles.buildPanelCols}>

                {/* Left: artifacts + weapons */}
                <div className={styles.buildPanelLeft}>
                  {renderArtifactBlock(build)}

                  {(build.weapons?.length ?? 0) > 0 && (
                    <div className={styles.buildBlock}>
                      <p className={styles.blockLabel}>{t(UI.char_weapons_pri)}</p>
                      <div className={styles.weaponList}>
                        {build.weapons!.map((wName, j) => {
                          const matched = weaponMap.get(cleanForLookup(wName))
                          const itemData: ItemData | undefined = matched ? {
                            kind: 'weapon', slug: matched.slug, name: matched.name, namePt: matched.namePt,
                            nameJa: matched.nameJa, nameZh: matched.nameZh,
                            rarity: matched.rarity, thumbnail: matched.thumbnail,
                            weaponType: matched.type, baseAtk: matched.baseAtk, maxAtk: matched.maxAtk,
                            subStat: matched.subStat, subStatValue: matched.subStatValue,
                            passive: matched.passive, passivePt: matched.passivePt,
                          } : undefined
                          return <ItemChip key={j} name={wName} index={j} item={itemData} />
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right column wrapper: stats + team below */}
                <div className={styles.buildPanelRightCol}>

                  <div className={styles.buildPanelRight}>
                    {build.mainStats && (
                      <div className={styles.buildBlock}>
                        <p className={styles.blockLabel}>{t(UI.char_main_stats)}</p>
                        <div className={styles.mainStatsGrid}>
                          {[
                            { slot: t(UI.char_hourglass), val: build.mainStats.sands },
                            { slot: t(UI.char_goblet),    val: build.mainStats.goblet },
                            { slot: t(UI.char_crown),     val: build.mainStats.circlet },
                          ].map(({ slot, val }) => val && (
                            <div key={slot} className={styles.mainStatItem}>
                              <span className={styles.mainStatSlot}>{slot}</span>
                              <span className={styles.mainStatVal}>{val}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {(build.substats?.length ?? 0) > 0 && (
                      <div className={styles.buildBlock}>
                        <p className={styles.blockLabel}>{t(UI.char_substats)}</p>
                        <div className={styles.substats}>
                          {build.substats!.map((s, j) => (
                            <span key={j} className={styles.substatChip}>
                              <span className={styles.substatNum}>{j + 1}</span>{s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {(build.talentPriority?.length ?? 0) > 0 && (
                      <div className={styles.buildBlock}>
                        <p className={styles.blockLabel}>{t(UI.char_talent_priority)}</p>
                        <div className={styles.talentPriList}>
                          {build.talentPriority!.map((tp, j) => (
                            <span key={j} className={styles.talentPriItem}>
                              <span className={styles.talentPriNum}>{j + 1}</span>
                              {tp}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Team comp — below stats, next to artifacts */}
                  <div className={styles.buildPanelFull}>
                    <p className={styles.blockLabel}>{t(UI.char_team_comp)}</p>
                    {(build.teamComp?.length ?? 0) > 0 ? (
                      <div className={styles.teamGrid}>
                        {build.teamComp!.map((slot, j) => {
                          const names = Array.isArray(slot.options)
                            ? slot.options
                            : slot.options ? [slot.options] : []
                          return (
                            <div key={j} className={styles.teamSlot}>
                              <span className={styles.teamRole}>{slot.role}</span>
                              <div className={styles.teamChipRow}>
                                {names.map((name, ni) => renderTeamChar(name, ni))}
                              </div>
                              {slot.notes && <span className={styles.teamNote}>{slot.notes}</span>}
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <p className={styles.teamNoData}>{t(UI.char_team_no_data)}</p>
                    )}
                  </div>

                </div>{/* end buildPanelRightCol */}

              </div>{/* end buildPanelCols */}

              {/* Notes — collapsible */}
              {(build.notesPt ?? build.notes) && (
                <details className={styles.buildNotesWrap}>
                  <summary className={styles.buildNotesSummary}>
                    <ChevronDownIcon size={13} className={styles.summaryChevron} strokeWidth={2.5} />
                    {t('Notas', 'Notes')}
                  </summary>
                  <p className={`${styles.buildNote} selectable`}>{t(build.notesPt, build.notes)}</p>
                </details>
              )}

            </div>{/* end buildPanel */}

          </section>
        )
      })()}

      {/* ══════════ EVOLVE TAB ══════════ */}
      {tab === 'evolve' && (
        <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }}>
          <h2 className={styles.sectionTitle}>{t(UI.char_tab_evolve)}</h2>
          <p className={styles.sectionSub}>{t(UI.evolve_subtitle)}</p>

          <div className={styles.evolveLayout}>
            {/* ── Selection ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>

              {/* Ascension */}
              {(ch.ascensionPhases?.length ?? 0) > 0 && (
                <div className={styles.evolveBlock}>
                  <p className={styles.blockLabel}>{t(UI.char_asc_mats)}</p>
                  <div className={styles.evolveRange}>
                    <select
                      className={styles.evolveSel}
                      value={evolveAscFrom}
                      onChange={e => {
                        const v = Number(e.target.value)
                        setEvolveAscFrom(v)
                        if (evolveAscTo <= v) setEvolveAscTo(v + 1)
                      }}
                    >
                      {Array.from({ length: ch.ascensionPhases!.length }, (_, i) => (
                        <option key={i} value={i}>{EVOLVE_ASC_LABELS[i]}</option>
                      ))}
                    </select>
                    <ArrowRightIcon size={13} style={{ flexShrink: 0, opacity: 0.45 }} />
                    <select
                      className={styles.evolveSel}
                      value={evolveAscTo}
                      onChange={e => setEvolveAscTo(Number(e.target.value))}
                    >
                      {Array.from({ length: ch.ascensionPhases!.length - evolveAscFrom }, (_, i) => {
                        const v = evolveAscFrom + i + 1
                        return <option key={v} value={v}>{EVOLVE_ASC_LABELS[v]}</option>
                      })}
                    </select>
                  </div>
                </div>
              )}

              {/* Skills */}
              {effectiveTalentCosts.length > 0 && combatTalents.length > 0 && (
                <div className={styles.evolveBlock}>
                  <p className={styles.blockLabel}>{t(UI.evolve_skills)}</p>
                  <div className={styles.evolveSkillList}>
                    {combatTalents.map((tal, i) => {
                      const talName = (isTraveler ? undefined : localeTalent(i))?.name ?? tal.name ?? `Skill ${i + 1}`
                      const from    = evolveSkillFroms[i]   ?? 1
                      const to      = evolveSkillTos[i]     ?? 10
                      const enabled = evolveSkillEnabled[i] ?? true
                      return (
                        <div key={i} className={`${styles.evolveSkillRow} ${!enabled ? styles.evolveSkillDisabled : ''}`}>
                          <button
                            className={`${styles.evolveSkillToggle} ${enabled ? styles.evolveSkillToggleOn : ''}`}
                            onClick={() => setEvolveSkillEnabled(prev => { const n = [...prev]; n[i] = !n[i]; return n })}
                            aria-label={enabled ? 'Disable skill' : 'Enable skill'}
                            aria-pressed={enabled}
                          >
                            <span className={styles.evolveToggleDot} />
                          </button>
                          {tal.icon && (
                            <div className={styles.evolveSkillIcon}>
                              <Image src={tal.icon} alt={talName} fill sizes="28px" style={{ objectFit: 'contain', padding: '2px' }} />
                            </div>
                          )}
                          <span className={styles.evolveSkillName}>{talName}</span>
                          <div className={`${styles.evolveRange} ${!enabled ? styles.evolveRangeDisabled : ''}`}>
                            <select
                              className={styles.evolveSel}
                              value={from}
                              disabled={!enabled}
                              onChange={e => {
                                const v = Number(e.target.value)
                                setEvolveSkillFroms(prev => { const n = [...prev]; n[i] = v; return n })
                                if (to <= v) setEvolveSkillTos(prev => { const n = [...prev]; n[i] = v + 1; return n })
                              }}
                            >
                              {Array.from({ length: 9 }, (_, j) => (
                                <option key={j + 1} value={j + 1}>Lv. {j + 1}</option>
                              ))}
                            </select>
                            <ArrowRightIcon size={12} style={{ flexShrink: 0, opacity: 0.45 }} />
                            <select
                              className={styles.evolveSel}
                              value={to}
                              disabled={!enabled}
                              onChange={e => setEvolveSkillTos(prev => { const n = [...prev]; n[i] = Number(e.target.value); return n })}
                            >
                              {Array.from({ length: 10 - from }, (_, j) => {
                                const v = from + j + 1
                                return <option key={v} value={v}>Lv. {v}</option>
                              })}
                            </select>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* ── Summary ── */}
            <div className={styles.evolveSummary}>
              <div className={styles.evolveSummaryHead}>
                <p className={styles.blockLabel}>{t(UI.evolve_total)}</p>
                {(evolveCost.mora > 0 || evolveCost.mats.length > 0) && (
                  <button className={styles.evolvePrintBtn} onClick={() => generatePDF()}>
                    <DownloadIcon size={13} />
                    {t(UI.evolve_print)}
                  </button>
                )}
              </div>

              {evolveCost.mora === 0 && evolveCost.mats.length === 0 ? (
                <p className={styles.evolveEmpty}>{t(UI.evolve_nothing)}</p>
              ) : (
                <>
                  {evolveCost.mora > 0 && (
                    <div className={styles.evolveMatRow}>
                      <ItemChip name="Mora" index={0} item={moraItemData} inlineMode qty={evolveCost.mora.toLocaleString()} />
                    </div>
                  )}
                  {evolveCost.mats.length > 0 && (
                    <div className={styles.evolveMatChips}>
                      {evolveCost.mats.map((mat, j) => resolveChip(mat, j))}
                    </div>
                  )}
                  {evolveCost.mats.length > 0 && (
                    <p className={styles.evolveCraftTip}>{t(UI.evolve_craft_tip)}</p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* ── Print-only checklist ── */}
          <div className={styles.evolvePrint}>
            <p className={styles.evolvePrintTitle}>{localName} — {t(UI.evolve_print)}</p>
            <p className={styles.evolvePrintMeta}>{displayElement} · {'★'.repeat(ch.rarity)}</p>

            <div className={styles.evolvePrintSection}>
              <p className={styles.evolvePrintSectionTitle}>{t({ en: 'Upgrades Selected', pt: 'Upgrades Selecionados', ja: '育成内容', zh: '选择的培养内容' })}</p>
              <ul className={styles.evolvePrintList}>
                {evolveAscTo > evolveAscFrom && (
                  <li>{t(UI.char_asc_mats)}: {EVOLVE_ASC_LABELS[evolveAscFrom]} → {EVOLVE_ASC_LABELS[evolveAscTo]}</li>
                )}
                {combatTalents.map((tal, i) => {
                  if (!(evolveSkillEnabled[i] ?? true)) return null
                  const from = evolveSkillFroms[i] ?? 1
                  const to   = evolveSkillTos[i]  ?? 10
                  if (to <= from) return null
                  const talName = (isTraveler ? undefined : localeTalent(i))?.name ?? tal.name ?? `Skill ${i + 1}`
                  return <li key={i}>{talName}: Lv. {from} → Lv. {to}</li>
                })}
              </ul>
            </div>

            {(evolveCost.mora > 0 || evolveCost.mats.length > 0) && (
              <div className={styles.evolvePrintSection}>
                <p className={styles.evolvePrintSectionTitle}>{t(UI.evolve_total)}</p>
                <table className={styles.evolvePrintTable}>
                  <thead>
                    <tr>
                      <th>{t(UI.char_materials)}</th>
                      <th>{t({ en: 'Required', pt: 'Necessário', ja: '必要数', zh: '所需' })}</th>
                      <th>{t({ en: 'In Stock', pt: 'Tenho', ja: '所持数', zh: '已有' })}</th>
                      <th>{t({ en: 'Still Need', pt: 'Falta', ja: '不足分', zh: '还需' })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {evolveCost.mora > 0 && (
                      <tr>
                        <td>Mora</td>
                        <td>{evolveCost.mora.toLocaleString()}</td>
                        <td />
                        <td />
                      </tr>
                    )}
                    {evolveCost.mats.map((mat, j) => {
                      const resolved = materials.find((m: any) => m.slug === mat.itemSlug || m.name === mat.name)
                      const name = resolved
                        ? entityName(resolved.name, resolved.namePt, resolved.nameJa, resolved.nameZh)
                        : mat.name
                      return (
                        <tr key={j}>
                          <td>{name}</td>
                          <td>{mat.quantity}</td>
                          <td />
                          <td />
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      </div>{/* end tabPanel */}

      {/* ══════════ KQM GUIDE SIDE TAB + DRAWER ══════════ */}
      {ch.buildGuide?.sourceUrl && (
        <>
          {/* Fixed side tab — visible only on builds tab */}
          <button
            className={`${styles.kqmSideTab} ${tab === 'builds' ? styles.kqmSideTabVisible : ''} ${guideOpen ? styles.kqmSideTabOpen : ''}`}
            style={{ '--el': elColor } as React.CSSProperties}
            onClick={() => {
              if (!guideOpen) setGuideEverOpened(true)
              setGuideOpen(o => !o)
            }}
            aria-label={guideOpen ? 'Fechar guia' : 'Abrir guia KQM'}
          >
            {guideOpen
              ? <XIcon size={15} strokeWidth={2.5} />
              : <>
                  <Image src={kqmLogo} alt="KQM" width={26} height={26} className={styles.kqmSideLogo} />
                  <span className={styles.kqmSideLabel}>Guide</span>
                  <ChevronLeftIcon size={11} strokeWidth={2.5} />
                </>
            }
          </button>

          {/* Drawer + backdrop (portal so it escapes any overflow:hidden) */}
          {galleryMounted && createPortal(
            <>
              {/* Backdrop */}
              <div
                className={`${styles.guideBackdrop} ${guideOpen ? styles.guideBackdropOpen : ''}`}
                onClick={() => setGuideOpen(false)}
              />

              {/* Panel */}
              <div
                className={`${styles.guideDrawer} ${guideOpen ? styles.guideDrawerOpen : ''}`}
                style={{ '--el': elColor } as React.CSSProperties}
              >
                {/* Header */}
                <div className={styles.guideDrawerHead}>
                  <div className={styles.guideDrawerTitle}>
                    <Image src={kqmLogo} alt="KQM" width={20} height={20} className={styles.kqmDrawerLogo} />
                    <span>{ch.buildGuide!.source ?? 'Guide'}</span>
                    {(ch.buildGuide!.authors?.length ?? 0) > 0 && (
                      <span className={styles.guideDrawerAuthors}>
                        — {ch.buildGuide!.authors!.join(', ')}
                      </span>
                    )}
                  </div>
                  <div className={styles.guideDrawerActions}>
                    <a
                      href={ch.buildGuide!.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.guideDrawerExtLink}
                    >
                      <ExternalLinkIcon size={12} strokeWidth={2} />
                      {t({ en: 'Open tab', pt: 'Abrir aba', ja: '新しいタブ', zh: '新标签页' })}
                    </a>
                    <button
                      className={styles.guideDrawerClose}
                      onClick={() => setGuideOpen(false)}
                      aria-label="Fechar"
                    >
                      <XIcon size={15} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>

                {/* iframe body — only injected after first open */}
                <div className={styles.guideDrawerBody}>
                  {!guideLoaded && (
                    <div className={styles.guideDrawerLoading}>
                      <span>{t({ en: 'Loading guide…', pt: 'Carregando guia…', ja: 'ガイドを読込中…', zh: '加载攻略中…' })}</span>
                    </div>
                  )}
                  {guideEverOpened && (
                    <iframe
                      src={ch.buildGuide!.sourceUrl}
                      className={`${styles.guideDrawerFrame} ${guideLoaded ? styles.guideDrawerFrameLoaded : ''}`}
                      onLoad={() => setGuideLoaded(true)}
                      sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                      title={`${ch.name} — ${ch.buildGuide!.source ?? 'Guide'}`}
                    />
                  )}
                </div>
              </div>
            </>,
            document.body
          )}
        </>
      )}

    </div>
  )
}

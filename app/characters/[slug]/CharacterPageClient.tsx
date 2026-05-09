'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Fragment, useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import ItemChip, { ItemData } from '@/components/ItemChip/ItemChip'
import ReactMarkdown from 'react-markdown'
import { RichText, richMdComponents } from '@/lib/richText'
import { StarIcon, ArrowRightIcon, CharacterIcon, TierListIcon, SparkleIcon, GemIcon, WeaponIcon, XIcon, ChevronLeftIcon, ChevronRightIcon } from '@/components/Icons/Icons'
import { Hexagon, Download } from 'lucide-react'
import styles from './character.module.css'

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
  type?: string; name?: string; icon?: string; description?: string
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

interface CharacterData {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  element: string; weaponType: string; rarity: number
  region?: string; regionPt?: string; regionJa?: string; regionZh?: string
  thumbnail?: string; splashArt?: string; galleryImages?: string[]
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

type TabKey = 'overview' | 'stats' | 'talentos' | 'constelacoes' | 'materiais' | 'builds'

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
  const [tab, setTab] = useState<TabKey>('overview')
  const [selectedCons, setSelectedCons] = useState(0)
  const [selectedBuild, setSelectedBuild] = useState(0)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [galleryMounted, setGalleryMounted] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  const galleryTrackRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setGalleryMounted(true) }, [])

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
  const elColor = ELEMENT_COLORS[ch.element] ?? '#888'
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

  const tabs: { key: TabKey; label: LangMap }[] = [
    { key: 'overview',    label: UI.char_tab_overview      },
    { key: 'stats',       label: UI.char_tab_stats         },
    { key: 'talentos',    label: UI.char_tab_talents       },
    ...(ch.constellations?.length ? [{ key: 'constelacoes' as TabKey, label: UI.char_tab_constellations }] : []),
    { key: 'materiais',   label: UI.char_tab_materials     },
    ...(ch.builds?.length ? [{ key: 'builds' as TabKey,    label: UI.char_tab_builds }] : []),
  ]

  const MOBILE_LABELS: Record<TabKey, LangMap> = {
    overview:     { en: 'Info',    pt: 'Info',    ja: '概要',   zh: '概览'  },
    stats:        { en: 'Stats',   pt: 'Stats',   ja: '属性',   zh: '属性'  },
    talentos:     { en: 'Skills',  pt: 'Skills',  ja: '天賦',   zh: '天赋'  },
    constelacoes: { en: 'Cons.',   pt: 'Cons.',   ja: '命座',   zh: '命座'  },
    materiais:    { en: 'Mats.',   pt: 'Mats.',   ja: '素材',   zh: '素材'  },
    builds:       { en: 'Builds',  pt: 'Builds',  ja: 'ビルド', zh: '配装'  },
  }

  const TAB_ICONS: Record<TabKey, React.ReactNode> = {
    overview:     <CharacterIcon      className={styles.tabIcon} />,
    stats:        <TierListIcon       className={styles.tabIcon} />,
    talentos:     <SparkleIcon        className={styles.tabIcon} />,
    constelacoes: <Hexagon            className={styles.tabIcon} strokeWidth={1.75} />,
    materiais:    <GemIcon            className={styles.tabIcon} />,
    builds:       <WeaponIcon         className={styles.tabIcon} />,
  }

  const galleryItems = [
    ch.thumbnail ? { src: ch.thumbnail, label: t({ pt: 'Retrato', en: 'Portrait', ja: 'サムネイル', zh: '头像' }), file: `${ch.slug}-thumbnail`, wide: false } : null,
    ch.splashArt  ? { src: ch.splashArt,  label: t({ pt: 'Arte Splash', en: 'Splash Art', ja: 'スプラッシュアート', zh: '立绘' }), file: `${ch.slug}-splash`, wide: true  } : null,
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

        {ch.splashArt && (
          <div className={styles.splashOverlay} aria-hidden="true">
            <Image
              src={ch.splashArt}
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
                {ch.element}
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
                    <Download size={14} strokeWidth={2.5} />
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
        <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }}>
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
                      {statLabels.map(lbl => (
                        <th key={lbl} className={styles.mergedStatCol}>{lbl}</th>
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
                            {ascTotal.mats.map((mat, j) => resolveChip(mat, j))}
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
      {tab === 'talentos' && (ch.talents?.length ?? 0) > 0 && (
        <section className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }} aria-labelledby="talents-h">
          <h2 id="talents-h" className={styles.sectionTitle}>{t(UI.char_tab_talents)}</h2>

          <div className={styles.talentsGrid}>
            {ch.talents!.map((talent, i) => {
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
                  {localDesc && (
                    <div className={`${styles.talentDesc} selectable`}>
                      <ReactMarkdown components={richMdComponents}>{localDesc}</ReactMarkdown>
                    </div>
                  )}
                  {(talent.table?.length ?? 0) > 0 && (
                    <details className={styles.talentTableWrap}>
                      <summary className={styles.talentTableSummary}>{t(UI.char_view_skill)}</summary>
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

      {tab === 'talentos' && !(ch.talents?.length) && (
        <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }}>
          <p style={{ color: 'var(--text-muted)' }}>{t(UI.char_no_talents)}</p>
        </div>
      )}

      {/* ── Talent level costs (shown at bottom of Talents tab) ── */}
      {tab === 'talentos' && (ch.talentLevelCosts?.length ?? 0) > 0 && (
        <section className="container" style={{ paddingTop: 'var(--space-4)', paddingBottom: 'var(--space-16)' }}>
          <h2 className={styles.sectionTitle} style={{ marginBottom: 'var(--space-2)' }}>
            {t(UI.char_talent_costs)}
          </h2>
          <p className={styles.sectionSub}>{t(UI.char_mats_per_lvl)}</p>
          {renderMatTable(
            ch.talentLevelCosts!,
            e => t(`Nv. ${e.level}`, `Lv. ${e.level}`),
            t(UI.char_total_lv10),
          )}
        </section>
      )}

      {/* ══════════ MATERIALS TAB ══════════ */}
      {tab === 'materiais' && (
        <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }}>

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
          {((ch.talentLevelCosts?.length ?? 0) > 0 || (ch.talentMaterials?.length ?? 0) > 0) && (
            <section aria-labelledby="tal-mats-h" style={{ marginTop: 'var(--space-10)' }}>
              <h2 id="tal-mats-h" className={styles.sectionTitle}>{t(UI.char_talent_mats)}</h2>
              <p className={styles.sectionSub}>{t(UI.char_cost_per_lvl)}</p>
              {(ch.talentLevelCosts?.length ?? 0) > 0 ? (
                renderMatTable(
                  ch.talentLevelCosts!,
                  e => t(`Nv. ${e.level}`, `Lv. ${e.level}`),
                  t(UI.char_total_lv10),
                )
              ) : (
                <div className={styles.weaponList}>
                  {ch.talentMaterials!.map((mat, i) => resolveChip(mat, i))}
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
      {tab === 'builds' && (ch.builds?.length ?? 0) > 0 && (() => {
        const builds = ch.builds!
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
                  <summary className={styles.buildNotesSummary}>{t('Notas', 'Notes')}</summary>
                  <p className={`${styles.buildNote} selectable`}>{t(build.notesPt, build.notes)}</p>
                </details>
              )}

            </div>{/* end buildPanel */}
          </section>
        )
      })()}

      </div>{/* end tabPanel */}
    </div>
  )
}

'use client'

import { useState, useEffect, FormEvent } from 'react'
import {
  PlusIcon, XIcon, TrashIcon, RefreshIcon,
  CharacterIcon, WeaponIcon, ArtifactIcon,
  ExternalLinkIcon, EditIcon,
} from '@/components/Icons/Icons'
import { ASCENSION_STATS, WEAPON_TYPES, ELEMENTS, CRAFT_STATIONS, CRAFT_STATION_LABELS } from '@/lib/constants'
import styles from './admin.module.css'

type Tab = 'characters' | 'weapons' | 'artifacts' | 'items' | 'mobs' | 'domains' | 'translations'

interface CharacterRow {
  _id: string; slug: string; name: string
  element: string; weaponType: string; rarity: number
  thumbnail?: string; tier?: string
}
interface WeaponRow { _id: string; slug: string; name: string; type: string; rarity: number; thumbnail?: string; baseAtk?: number; maxAtk?: number; subStat?: string; subStatValue?: string; passive?: string; description?: string; ascensionMaterials?: {itemSlug: string; amount?: number}[] }
interface ArtifactRow { _id: string; slug: string; name: string; thumbnail?: string; domain?: string; set2Bonus?: string; set4Bonus?: string; }
interface CraftRecipeRow { station: string; inputs: { itemSlug: string; quantity: number }[]; moraCost?: number; craftingTime?: number; outputQuantity?: number; notes?: string }
interface ItemRow { _id: string; slug: string; name: string; type: string; rarity?: number; thumbnail?: string; description?: string; source?: string; droppedBy?: { mobSlug: string; dropRate: string }[]; domainSlugs?: string[]; craftRecipes?: CraftRecipeRow[] }
interface MobDropItem { itemSlug: string; dropRate: string }
interface MobDropTier { tier: string; minLevel: string; maxLevel: string; items: MobDropItem[] }
interface MobRow { _id: string; slug: string; name: string; type: string; thumbnail?: string; region?: string; description?: string; drops?: MobDropTier[] }
interface DomainPhaseRow { levelName: string; requiredAR: number; recommendLevel: number; drops?: { itemSlug: string }[] }
interface DomainWeeklyGroup { group: number; label: string; drops: { itemSlug: string }[] }
interface DomainRow { _id: string; slug: string; name: string; thumbnail?: string; region?: string; description?: string; types?: string[]; unlockLevels?: DomainPhaseRow[]; weeklyGroups?: DomainWeeklyGroup[] }

const TIERS = ['', 'SS', 'S', 'A', 'B', 'C']
const RARITIES_W = ['5', '4', '3', '2', '1']

// ─── Empty form builders ────────────────────────────────────────
const emptyBuild = () => ({
  name: '', priority: '1',
  artifacts: [''], weapons: [''],
  mainStats: { sands: '', goblet: '', circlet: '' },
  substats: [''],
  teamComp: [{ role: '', options: '', notes: '' }],
  notes: '',
  talentPriority: ['Normal', 'Skill', 'Burst'],
  talentLevels: { normal: '9', skill: '9', burst: '9' },
})

const emptyChar = () => ({
  slug: '', name: '',
  element: 'Pyro', weaponType: 'Sword', rarity: '5',
  region: '', thumbnail: '', splashArt: '',
  galleryImages: [] as string[],
  description: '', constellation: '', ascensionStat: '',
  statTableRaw: '',
  statTableMode: 'tsv' as 'tsv' | 'manual',
  statTableManual: [] as { label: string; values: string[] }[],
  tier: '',
  talents: [] as { type: string; name: string; description?: string; tableRaw?: string; tableMode?: 'tsv' | 'manual'; tableManual?: { label: string; values: string[] }[] }[],
  ascensionMaterials: [] as { itemSlug: string; quantity: number | string }[],
  talentMaterials: [] as { itemSlug: string; quantity: number | string }[],
  builds: [emptyBuild()],
})


const emptyWeapon = () => ({
  slug: '', name: '',
  type: 'Sword', rarity: '5',
  thumbnail: '',
  baseAtk: '', maxAtk: '',
  subStat: '', subStatValue: '',
  passive: '', description: '',
  ascensionMaterials: [] as { itemSlug: string; amount: string | number }[],
})

const emptyArtifact = () => ({
  slug: '', name: '',
  thumbnail: '', domain: '',
  set2Bonus: '', set4Bonus: '',
})

const emptyRecipe = () => ({
  station: 'crafting_bench',
  inputs: [] as { itemSlug: string; quantity: string }[],
  moraCost: '',
  craftingTime: '',
  outputQuantity: '',
  notes: '',
})

const emptyItem = () => ({
  slug: '', name: '', type: 'common', rarity: '3',
  thumbnail: '', description: '', source: '',
  droppedBy: [] as { mobSlug: string; dropRate: string }[],
  domainSlugs: [] as string[],
  craftRecipes: [] as ReturnType<typeof emptyRecipe>[],
})

const emptyMobDropItem = (): MobDropItem => ({ itemSlug: '', dropRate: '' })
const emptyMobDropTier = (): MobDropTier => ({ tier: '', minLevel: '', maxLevel: '', items: [emptyMobDropItem()] })

const emptyMob = () => ({
  slug: '', name: '',
  type: 'common', region: '',
  thumbnail: '', description: '',
  drops: [] as MobDropTier[],
})

const emptyPhase = () => ({
  levelName: '', requiredAR: '', recommendLevel: '',
  drops: [] as { itemSlug: string }[],
})

const emptyWeeklyGroup = (group: number): DomainWeeklyGroup => ({ group, label: '', drops: [] })

const emptyDomain = () => ({
  slug: '', name: '',
  thumbnail: '', region: '',
  description: '',
  types: [] as string[],
  unlockLevels: [] as ReturnType<typeof emptyPhase>[],
  weeklyGroups: [emptyWeeklyGroup(0), emptyWeeklyGroup(1), emptyWeeklyGroup(2)],
})

// Restore character from DB into form shape
function charToForm(ch: any) {
  return {
    slug: ch.slug ?? '', name: ch.name ?? '',
    element: ch.element ?? 'Pyro', weaponType: ch.weaponType ?? 'Sword',
    rarity: String(ch.rarity ?? 5),
    region: ch.region ?? '',
    thumbnail: ch.thumbnail ?? '', splashArt: ch.splashArt ?? '',
    galleryImages: (ch.galleryImages ?? []) as string[],
    description: ch.description ?? '',
    constellation: ch.constellation ?? '',
    ascensionStat: ch.ascensionStat ?? '',
    statTableRaw: ch.statTable?.length ? ch.statTable.map((row: any) => `${row.label}\t${row.values.join('\t')}`).join('\n') : '',
    statTableMode: 'tsv' as const,
    statTableManual: [] as { label: string; values: string[] }[],
    tier: ch.tier ?? '',
    talents: ch.talents?.length
      ? ch.talents.map((t: any) => ({
          type: t.type ?? 'Normal',
          name: t.name ?? '',
          description: t.description ?? '',
          tableRaw: t.table?.length ? t.table.map((row: any) => `${row.label}\t${row.values.join('\t')}`).join('\n') : '',
          tableMode: 'tsv' as const,
          tableManual: [] as { label: string; values: string[] }[],
        }))
      : [],
    ascensionMaterials: ch.ascensionMaterials?.length
      ? ch.ascensionMaterials.map((m: any) => ({ itemSlug: m.itemSlug ?? '', quantity: m.quantity ?? 1 }))
      : [],
    talentMaterials: ch.talentMaterials?.length
      ? ch.talentMaterials.map((m: any) => ({ itemSlug: m.itemSlug ?? '', quantity: m.quantity ?? 1 }))
      : [],
    builds: ch.builds?.length
      ? ch.builds.map((b: any) => ({
          name: b.name ?? '', priority: String(b.priority ?? 1),
          artifacts: b.artifacts?.length ? b.artifacts : [''],
          weapons: b.weapons?.length ? b.weapons : [''],
          mainStats: { sands: b.mainStats?.sands ?? '', goblet: b.mainStats?.goblet ?? '', circlet: b.mainStats?.circlet ?? '' },
          substats: b.substats?.length ? b.substats : [''],
          teamComp: b.teamComp?.length
            ? b.teamComp.map((tc: any) => ({
                role: tc.role ?? '',
                options: Array.isArray(tc.options) ? tc.options.join(', ') : (tc.options ?? ''),
                notes: tc.notes ?? '',
              }))
            : [{ role: '', options: '', notes: '' }],
          notes: b.notes ?? '',
          talentPriority: b.talentPriority?.length ? b.talentPriority : ['Normal', 'Skill', 'Burst'],
          talentLevels: { normal: String(b.talentLevels?.normal ?? 9), skill: String(b.talentLevels?.skill ?? 9), burst: String(b.talentLevels?.burst ?? 9) },
        }))
      : [emptyBuild()],
  }
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────

export default function AdminPanel() {
  const [secret, setSecret] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [tab, setTab] = useState<Tab>('characters')

  const [characters, setCharacters] = useState<CharacterRow[]>([])
  const [weapons, setWeapons] = useState<WeaponRow[]>([])
  const [artifacts, setArtifacts] = useState<ArtifactRow[]>([])
  const [items, setItems] = useState<ItemRow[]>([])
  const [mobs, setMobs] = useState<MobRow[]>([])
  const [domains, setDomains] = useState<DomainRow[]>([])

  const [status, setStatus] = useState('')
  const [statusType, setStatusType] = useState<'info' | 'error'>('info')
  const [loading, setLoading] = useState(false)

  // Character form state
  const [showCharForm, setShowCharForm] = useState(false)
  const [editingSlug, setEditingSlug] = useState<string | null>(null)
  const [charForm, setCharForm] = useState(emptyChar())

  // Weapon form state
  const [showWeaponForm, setShowWeaponForm] = useState(false)
  const [weaponForm, setWeaponForm] = useState(emptyWeapon())

  // Artifact form state
  const [showArtifactForm, setShowArtifactForm] = useState(false)
  const [artifactForm, setArtifactForm] = useState(emptyArtifact())

  // Item form state
  const [showItemForm, setShowItemForm] = useState(false)
  const [itemForm, setItemForm] = useState(emptyItem())

  // Mob form state
  const [showMobForm, setShowMobForm] = useState(false)
  const [mobForm, setMobForm] = useState(emptyMob())

  // Domain form state
  const [showDomainForm, setShowDomainForm] = useState(false)
  const [domainForm, setDomainForm] = useState(emptyDomain())

  // Edit states for non-character entities
  const [editingWeaponSlug, setEditingWeaponSlug] = useState<string | null>(null)
  const [editingArtifactSlug, setEditingArtifactSlug] = useState<string | null>(null)
  const [editingItemSlug, setEditingItemSlug] = useState<string | null>(null)
  const [editingMobSlug, setEditingMobSlug] = useState<string | null>(null)
  const [editingDomainSlug, setEditingDomainSlug] = useState<string | null>(null)

  const hdrs = { 'Content-Type': 'application/json', 'x-admin-secret': secret }

  const notify = (msg: string, type: 'info' | 'error' = 'info') => {
    setStatus(msg); setStatusType(type)
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const [cR, wR, aR, iR, mR, dR] = await Promise.all([
        fetch('/api/characters'), fetch('/api/weapons'),
        fetch('/api/artifacts'), fetch('/api/items'),
        fetch('/api/mobs'), fetch('/api/domains')
      ])
      const [cD, wD, aD, iD, mD, dD] = await Promise.all([cR.json(), wR.json(), aR.json(), iR.json(), mR.json(), dR.json()])
      setCharacters(cD.characters ?? [])
      setWeapons(wD.weapons ?? [])
      setArtifacts(aD.artifacts ?? [])
      setItems(iD.items ?? [])
      setMobs(mD.mobs ?? [])
      setDomains(dD.domains ?? [])
    } catch { notify('Erro ao carregar dados.', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { if (authenticated) fetchData() }, [authenticated]) // eslint-disable-line

  const login = async (e: FormEvent) => {
    e.preventDefault()
    notify('Verificando…')
    try {
      const res = await fetch('/api/admin/check', {
        headers: { 'x-admin-secret': secret },
      })
      if (res.ok) {
        setAuthenticated(true)
        setStatus('')
      } else {
        notify('Secret inválido. Tente novamente.', 'error')
      }
    } catch {
      notify('Erro de rede ao verificar.', 'error')
    }
  }

  // ── Character form helpers ──────────────────────────────────────
  const setF = (key: string, val: string) => setCharForm(f => ({ ...f, [key]: val }))

  const setBuildField = (bi: number, key: string, val: string) =>
    setCharForm(f => { const b = [...f.builds]; (b[bi] as any)[key] = val; return { ...f, builds: b } })

  const setBuildArr = (bi: number, key: 'artifacts' | 'weapons' | 'substats', idx: number, val: string) =>
    setCharForm(f => {
      const b = [...f.builds]; const arr = [...(b[bi] as any)[key]]
      arr[idx] = val; (b[bi] as any)[key] = arr; return { ...f, builds: b }
    })

  const addBuildArrItem = (bi: number, key: 'artifacts' | 'weapons' | 'substats') =>
    setCharForm(f => { const b = [...f.builds]; (b[bi] as any)[key] = [...(b[bi] as any)[key], '']; return { ...f, builds: b } })

  const removeBuildArrItem = (bi: number, key: 'artifacts' | 'weapons' | 'substats', idx: number) =>
    setCharForm(f => {
      const b = [...f.builds]; (b[bi] as any)[key] = (b[bi] as any)[key].filter((_: unknown, i: number) => i !== idx)
      return { ...f, builds: b }
    })

  const setBuildMainStat = (bi: number, slot: 'sands' | 'goblet' | 'circlet', val: string) =>
    setCharForm(f => { const b = [...f.builds]; b[bi].mainStats = { ...b[bi].mainStats, [slot]: val }; return { ...f, builds: b } })

  const setTeamComp = (bi: number, ti: number, key: string, val: string) =>
    setCharForm(f => {
      const b = [...f.builds]; const tc = [...b[bi].teamComp]; (tc[ti] as any)[key] = val; b[bi].teamComp = tc
      return { ...f, builds: b }
    })

  const addTeamSlot = (bi: number) =>
    setCharForm(f => { const b = [...f.builds]; b[bi].teamComp = [...b[bi].teamComp, { role: '', options: '', notes: '' }]; return { ...f, builds: b } })

  const removeTeamSlot = (bi: number, ti: number) =>
    setCharForm(f => { const b = [...f.builds]; b[bi].teamComp = b[bi].teamComp.filter((_, i) => i !== ti); return { ...f, builds: b } })

  const cancelCharForm = () => { setShowCharForm(false); setEditingSlug(null); setCharForm(emptyChar()); setStatus('') }

  const startEdit = async (slug: string) => {
    notify('Carregando personagem…')
    try {
      const res = await fetch(`/api/characters/${slug}`)
      const data = await res.json()
      setCharForm(charToForm(data.character))
      setEditingSlug(slug); setShowCharForm(true); setStatus('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch { notify('Erro ao carregar personagem.', 'error') }
  }

  // ── Character submit ────────────────────────────────────────────
  const submitChar = async (e: FormEvent) => {
    e.preventDefault(); notify('Salvando…')

    // Helper: parse TSV stat table (existing logic)
    const parseTSV = (raw: string): { label: string; values: string[] }[] => {
      if (!raw?.trim()) return []
      const lines = raw.trim().split('\n')
      const result: { label: string; values: string[] }[] = []
      let numCols = 0
      for (const line of lines) {
        const parts = line.split('\t').map(s => s.trim())
        if (result.length === 0) { numCols = parts.length; result.push({ label: parts[0] || '', values: parts.slice(1) }); continue }
        if (parts.length === 1 && parts[0] !== '') {
          const lastRow = result[result.length - 1]; if (lastRow) lastRow.values[lastRow.values.length - 1] += '\n' + parts[0]
        } else if (parts.length < numCols && parts.length > 1) {
          const values = new Array(numCols - 1).fill(''); for (let i = 0; i < parts.length; i++) values[i] = parts[i]; result.push({ label: '', values })
        } else { result.push({ label: parts[0] || '', values: parts.slice(1) }) }
      }
      return result
    }

    // Resolver itemSlug → dados completos do item
    const resolveItem = (itemSlug: string) => {
      const found = items.find(i => i.slug === itemSlug)
      return { itemSlug, name: found?.name || itemSlug, thumbnail: found?.thumbnail }
    }

    const payload = {
      ...charForm,
      rarity: parseInt(charForm.rarity),
      statTable: charForm.statTableMode === 'manual'
        ? charForm.statTableManual
        : parseTSV(charForm.statTableRaw),
      talents: charForm.talents.map(t => {
        let table: { label: string; values: string[] }[] | undefined
        if ((t as any).tableMode === 'manual') { table = (t as any).tableManual ?? [] }
        else if (t.tableRaw?.trim()) { table = parseTSV(t.tableRaw) }
        const { tableRaw, tableMode, tableManual, ...rest } = t as any
        return { ...rest, table }
      }),
      ascensionMaterials: charForm.ascensionMaterials
        .filter(m => m.itemSlug)
        .map(m => ({ ...resolveItem(m.itemSlug), quantity: Number(m.quantity) || 1 })),
      talentMaterials: charForm.talentMaterials
        .filter(m => m.itemSlug)
        .map(m => ({ ...resolveItem(m.itemSlug), quantity: Number(m.quantity) || 1 })),
      builds: charForm.builds.map(b => ({
        ...b, priority: parseInt(b.priority),
        artifacts: b.artifacts.filter(Boolean), weapons: b.weapons.filter(Boolean), substats: b.substats.filter(Boolean),
        teamComp: b.teamComp.map(tc => ({
          role: tc.role,
          options: tc.options.split(',').map(s => s.trim()).filter(Boolean),
          notes: tc.notes,
        })),
      })),
      galleryImages: charForm.galleryImages.filter(Boolean),
    }
    const isEdit = Boolean(editingSlug)
    try {
      const res = await fetch(isEdit ? `/api/characters/${editingSlug}` : '/api/characters', {
        method: isEdit ? 'PUT' : 'POST', headers: hdrs, body: JSON.stringify(payload),
      })
      if (res.ok) {
        notify(isEdit ? 'Personagem atualizado!' : 'Personagem criado!')
        cancelCharForm(); fetchData()
      } else {
        const d = await res.json(); notify(`Erro: ${d.error ?? res.statusText}`, 'error')
      }
    } catch { notify('Erro de rede.', 'error') }
  }


  const deleteChar = async (slug: string, name: string) => {
    if (!confirm(`Deletar "${name}"?`)) return
    notify(`Deletando ${name}…`)
    try {
      const res = await fetch(`/api/characters/${slug}`, { method: 'DELETE', headers: hdrs })
      if (res.ok) { notify('Deletado.'); fetchData() }
      else { const d = await res.json().catch(() => ({ error: res.statusText })); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  const updateTier = async (slug: string, tier: string) => {
    await fetch(`/api/characters/${slug}`, { method: 'PUT', headers: hdrs, body: JSON.stringify({ tier }) })
    fetchData()
  }

  // ── Weapon submit ───────────────────────────────────────────────
  const setWF = (k: string, v: string) => setWeaponForm(f => ({ ...f, [k]: v }))
  const handleWeaponMatChange = (i: number, k: string, v: string) => setWeaponForm(f => ({
    ...f, ascensionMaterials: f.ascensionMaterials.map((m, idx) => idx === i ? { ...m, [k]: v } : m)
  }))
  const handleAddWeaponMat = () => setWeaponForm(f => ({ ...f, ascensionMaterials: [...f.ascensionMaterials, { itemSlug: '', amount: '' }] }))
  const handleRemoveWeaponMat = (i: number) => setWeaponForm(f => ({ ...f, ascensionMaterials: f.ascensionMaterials.filter((_, idx) => idx !== i) }))

  const submitWeapon = async (e: FormEvent) => {
    e.preventDefault(); notify('Salvando arma…')
    const payload = {
      ...weaponForm,
      rarity:  parseInt(weaponForm.rarity),
      baseAtk: weaponForm.baseAtk ? parseInt(weaponForm.baseAtk) : undefined,
      maxAtk:  weaponForm.maxAtk  ? parseInt(weaponForm.maxAtk)  : undefined,
      ascensionMaterials: weaponForm.ascensionMaterials?.map(m => ({ itemSlug: m.itemSlug, amount: Number(m.amount) || undefined })) || []
    }
    try {
      const method = editingWeaponSlug ? 'PUT' : 'POST'
      const url = editingWeaponSlug ? `/api/weapons/${editingWeaponSlug}` : '/api/weapons'
      const res = await fetch(url, { method, headers: hdrs, body: JSON.stringify(payload) })
      if (res.ok) { notify(`Arma ${editingWeaponSlug ? 'atualizada' : 'criada'}!`); setShowWeaponForm(false); setEditingWeaponSlug(null); setWeaponForm(emptyWeapon()); fetchData() }
      else { const d = await res.json(); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  const handleEditWeapon = (slug: string) => {
    const w = weapons.find(x => x.slug === slug)
    if (!w) return
    setWeaponForm({
      slug: w.slug, name: w.name,
      type: w.type, rarity: String(w.rarity), thumbnail: w.thumbnail || '',
      baseAtk: w.baseAtk ? String(w.baseAtk) : '', maxAtk: w.maxAtk ? String(w.maxAtk) : '',
      subStat: w.subStat || '', subStatValue: w.subStatValue || '',
      passive: w.passive || '', description: w.description || '',
      ascensionMaterials: w.ascensionMaterials ? w.ascensionMaterials.map(m => ({ itemSlug: m.itemSlug, amount: m.amount || '' })) : []
    })
    setEditingWeaponSlug(w.slug)
    setShowWeaponForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteWeapon = async (slug: string, name: string) => {
    if (!confirm(`Deletar arma "${name}"?`)) return
    notify(`Deletando ${name}…`)
    try {
      const res = await fetch(`/api/weapons/${slug}`, { method: 'DELETE', headers: hdrs })
      if (res.ok) { notify('Arma deletada.'); fetchData() }
      else { const d = await res.json().catch(() => ({ error: res.statusText })); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  // ── Artifact submit ─────────────────────────────────────────────
  const setAF = (k: string, v: string) => setArtifactForm(f => ({ ...f, [k]: v }))

  const submitArtifact = async (e: FormEvent) => {
    e.preventDefault(); notify('Salvando artefato…')
    try {
      const method = editingArtifactSlug ? 'PUT' : 'POST'
      const url = editingArtifactSlug ? `/api/artifacts/${editingArtifactSlug}` : '/api/artifacts'
      const res = await fetch(url, { method, headers: hdrs, body: JSON.stringify(artifactForm) })
      if (res.ok) { notify(`Artefato ${editingArtifactSlug ? 'atualizado' : 'criado'}!`); setShowArtifactForm(false); setEditingArtifactSlug(null); setArtifactForm(emptyArtifact()); fetchData() }
      else { const d = await res.json(); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  const handleEditArtifact = (slug: string) => {
    const a = artifacts.find(x => x.slug === slug)
    if (!a) return
    setArtifactForm({
      slug: a.slug, name: a.name,
      thumbnail: a.thumbnail || '', domain: a.domain || '',
      set2Bonus: a.set2Bonus || '', set4Bonus: a.set4Bonus || ''
    })
    setEditingArtifactSlug(a.slug)
    setShowArtifactForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteArtifact = async (slug: string, name: string) => {
    if (!confirm(`Deletar artefato "${name}"?`)) return
    notify(`Deletando ${name}…`)
    try {
      const res = await fetch(`/api/artifacts/${slug}`, { method: 'DELETE', headers: hdrs })
      if (res.ok) { notify('Artefato deletado.'); fetchData() }
      else { const d = await res.json().catch(() => ({ error: res.statusText })); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  // ── Item submit ─────────────────────────────────────────────────
  const setIF = (k: string, v: string) => setItemForm(f => ({ ...f, [k]: v }))

  const submitItem = async (e: FormEvent) => {
    e.preventDefault(); notify('Salvando item…')
    const payload = {
      ...itemForm,
      rarity: parseInt(itemForm.rarity),
      craftRecipes: itemForm.craftRecipes.map(r => ({
        station: r.station,
        inputs: r.inputs.map(inp => ({ itemSlug: inp.itemSlug, quantity: parseInt(inp.quantity as string) || 1 })),
        moraCost:       r.moraCost       ? parseInt(r.moraCost as string)       : undefined,
        craftingTime:   r.craftingTime   ? parseInt(r.craftingTime as string)   : undefined,
        outputQuantity: r.outputQuantity ? parseInt(r.outputQuantity as string) : undefined,
        notes: r.notes || undefined,
      })),
    }
    try {
      const method = editingItemSlug ? 'PUT' : 'POST'
      const url = editingItemSlug ? `/api/items/${editingItemSlug}` : '/api/items'
      const res = await fetch(url, { method, headers: hdrs, body: JSON.stringify(payload) })
      if (res.ok) {
        notify(`Item ${editingItemSlug ? 'atualizado' : 'criado'}!`)
        setShowItemForm(false)
        setEditingItemSlug(null)
        setItemForm(emptyItem())
        fetchData()
      } else { const d = await res.json(); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  const handleEditItem = (slug: string) => {
    const i = items.find(x => x.slug === slug)
    if (!i) return
    setItemForm({
      slug: i.slug, name: i.name, type: i.type || 'common', rarity: String(i.rarity ?? 3),
      thumbnail: i.thumbnail || '', description: i.description || '',
      source: i.source || '', droppedBy: i.droppedBy || [],
      domainSlugs: i.domainSlugs || [],
      craftRecipes: (i.craftRecipes ?? []).map(r => ({
        station:        r.station,
        inputs:         r.inputs.map(inp => ({ itemSlug: inp.itemSlug, quantity: String(inp.quantity) })),
        moraCost:       r.moraCost       != null ? String(r.moraCost)       : '',
        craftingTime:   r.craftingTime   != null ? String(r.craftingTime)   : '',
        outputQuantity: r.outputQuantity != null ? String(r.outputQuantity) : '',
        notes:          r.notes ?? '',
      })),
    })
    setEditingItemSlug(i.slug)
    setShowItemForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteItem = async (slug: string, name: string) => {
    if (!confirm(`Deletar item "${name}"?`)) return
    notify(`Deletando ${name}…`)
    try {
      const res = await fetch(`/api/items/${slug}`, { method: 'DELETE', headers: hdrs })
      if (res.ok) { notify('Item deletado.'); fetchData() }
      else { const d = await res.json().catch(() => ({ error: res.statusText })); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  // ── Mob submit ─────────────────────────────────────────────────
  const setMF = (k: string, v: string) => setMobForm(f => ({ ...f, [k]: v }))

  const submitMob = async (e: FormEvent) => {
    e.preventDefault(); notify('Salvando monstro…')
    try {
      const method = editingMobSlug ? 'PUT' : 'POST'
      const url = editingMobSlug ? `/api/mobs/${editingMobSlug}` : '/api/mobs'
      const payload = {
        ...mobForm,
        drops: mobForm.drops
          .filter(t => t.tier.trim())
          .map(t => ({
            tier: t.tier,
            ...(t.minLevel !== '' && { minLevel: Number(t.minLevel) }),
            ...(t.maxLevel !== '' && { maxLevel: Number(t.maxLevel) }),
            items: t.items.filter(i => i.itemSlug).map(i => ({
              itemSlug: i.itemSlug,
              ...(i.dropRate && { dropRate: i.dropRate }),
            })),
          })),
      }
      const res = await fetch(url, { method, headers: hdrs, body: JSON.stringify(payload) })
      if (res.ok) {
        notify(`Monstro ${editingMobSlug ? 'atualizado' : 'criado'}!`)
        setShowMobForm(false)
        setEditingMobSlug(null)
        setMobForm(emptyMob())
        fetchData()
      } else { const d = await res.json(); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  const handleEditMob = (slug: string) => {
    const m = mobs.find(x => x.slug === slug)
    if (!m) return
    setMobForm({
      slug: m.slug, name: m.name, type: m.type || 'common',
      region: m.region || '', thumbnail: m.thumbnail || '',
      description: m.description || '',
      drops: (m.drops ?? []).map(t => ({
        tier: t.tier, minLevel: String(t.minLevel ?? ''), maxLevel: String(t.maxLevel ?? ''),
        items: t.items.length > 0
          ? t.items.map(i => ({ itemSlug: i.itemSlug, dropRate: i.dropRate ?? '' }))
          : [emptyMobDropItem()],
      })),
    })
    setEditingMobSlug(m.slug)
    setShowMobForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteMob = async (slug: string, name: string) => {
    if (!confirm(`Deletar monstro "${name}"?`)) return
    notify(`Deletando ${name}…`)
    try {
      const res = await fetch(`/api/mobs/${slug}`, { method: 'DELETE', headers: hdrs })
      if (res.ok) { notify('Monstro deletado.'); fetchData() }
      else { const d = await res.json().catch(() => ({ error: res.statusText })); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  // ── Domain submit ──────────────────────────────────────────────
  const setDF = (k: string, v: any) => setDomainForm(f => ({ ...f, [k]: v }))

  const handleDomainLvlChange = (i: number, k: string, v: string) => setDomainForm(f => ({
    ...f, unlockLevels: f.unlockLevels.map((l, idx) => idx === i ? { ...l, [k]: v } : l)
  }))
  const handleAddDomainLvl = () => setDomainForm(f => ({ ...f, unlockLevels: [...f.unlockLevels, emptyPhase()] }))
  const handleRemoveDomainLvl = (i: number) => setDomainForm(f => ({ ...f, unlockLevels: f.unlockLevels.filter((_, idx) => idx !== i) }))

  const handlePhaseDrop = (li: number, di: number, v: string) => setDomainForm(f => {
    const lvls = [...f.unlockLevels]
    const drops = [...(lvls[li].drops ?? [])]
    drops[di] = { itemSlug: v }
    lvls[li] = { ...lvls[li], drops }
    return { ...f, unlockLevels: lvls }
  })
  const handleAddPhaseDrop = (li: number) => setDomainForm(f => {
    const lvls = [...f.unlockLevels]
    lvls[li] = { ...lvls[li], drops: [...(lvls[li].drops ?? []), { itemSlug: '' }] }
    return { ...f, unlockLevels: lvls }
  })
  const handleRemovePhaseDrop = (li: number, di: number) => setDomainForm(f => {
    const lvls = [...f.unlockLevels]
    lvls[li] = { ...lvls[li], drops: (lvls[li].drops ?? []).filter((_, i) => i !== di) }
    return { ...f, unlockLevels: lvls }
  })

  const handleWeeklyGroupLabel = (groupIdx: number, val: string) =>
    setDomainForm(f => ({ ...f, weeklyGroups: f.weeklyGroups.map(g => g.group === groupIdx ? { ...g, label: val } : g) }))

  const handleWeeklyGroupDrop = (groupIdx: number, dropIdx: number, val: string) =>
    setDomainForm(f => ({ ...f, weeklyGroups: f.weeklyGroups.map(g => g.group === groupIdx ? { ...g, drops: g.drops.map((d, i) => i === dropIdx ? { itemSlug: val } : d) } : g) }))

  const handleAddWeeklyDrop = (groupIdx: number) =>
    setDomainForm(f => ({ ...f, weeklyGroups: f.weeklyGroups.map(g => g.group === groupIdx ? { ...g, drops: [...g.drops, { itemSlug: '' }] } : g) }))

  const handleRemoveWeeklyDrop = (groupIdx: number, dropIdx: number) =>
    setDomainForm(f => ({ ...f, weeklyGroups: f.weeklyGroups.map(g => g.group === groupIdx ? { ...g, drops: g.drops.filter((_, i) => i !== dropIdx) } : g) }))

  const handleDomainTypesChange = (type: string) => {
    setDomainForm(f => {
      const has = f.types.includes(type)
      return { ...f, types: has ? f.types.filter(t => t !== type) : [...f.types, type] }
    })
  }

  const submitDomain = async (e: FormEvent) => {
    e.preventDefault(); notify('Salvando domínio…')
    const payload = {
      ...domainForm,
      unlockLevels: domainForm.unlockLevels.map(l => ({
        levelName:      l.levelName,
        requiredAR:     Number(l.requiredAR) || 0,
        recommendLevel: Number(l.recommendLevel) || 0,
        drops:          (l.drops ?? []).filter(d => d.itemSlug),
      })),
      weeklyGroups: domainForm.weeklyGroups
        .filter(g => g.drops.some(d => d.itemSlug))
        .map(g => ({ group: g.group, label: g.label || undefined, drops: g.drops.filter(d => d.itemSlug) })),
    }
    try {
      const method = editingDomainSlug ? 'PUT' : 'POST'
      const url = editingDomainSlug ? `/api/domains/${editingDomainSlug}` : '/api/domains'
      const res = await fetch(url, { method, headers: hdrs, body: JSON.stringify(payload) })
      if (res.ok) { notify(`Domínio ${editingDomainSlug ? 'atualizado' : 'criado'}!`); setShowDomainForm(false); setEditingDomainSlug(null); setDomainForm(emptyDomain()); fetchData() }
      else { const d = await res.json(); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  const handleEditDomain = (slug: string) => {
    const d = domains.find(x => x.slug === slug)
    if (!d) return
    const existingGroups = d.weeklyGroups ?? []
    setDomainForm({
      slug: d.slug, name: d.name,
      thumbnail: d.thumbnail || '', region: d.region || '',
      description: d.description || '',
      types: d.types || [],
      unlockLevels: (d.unlockLevels ?? []).map(l => ({
        levelName:      l.levelName,
        requiredAR:     String(l.requiredAR ?? ''),
        recommendLevel: String(l.recommendLevel ?? ''),
        drops:          (l.drops ?? []).map(drop => ({ itemSlug: drop.itemSlug })),
      })),
      weeklyGroups: [0, 1, 2].map(idx => {
        const ex = existingGroups.find(g => g.group === idx)
        return ex
          ? { group: idx, label: ex.label ?? '', drops: (ex.drops ?? []).map(d => ({ itemSlug: d.itemSlug })) }
          : emptyWeeklyGroup(idx)
      }),
    })
    setEditingDomainSlug(d.slug)
    setShowDomainForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteDomain = async (slug: string, name: string) => {
    if (!confirm(`Deletar domínio "${name}"?`)) return
    notify(`Deletando ${name}…`)
    try {
      const res = await fetch(`/api/domains/${slug}`, { method: 'DELETE', headers: hdrs })
      if (res.ok) { notify('Domínio deletado.'); fetchData() }
      else { const d = await res.json().catch(() => ({ error: res.statusText })); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  // ── Item drops helpers ──────────────────────────────────────────
  const handleAddDrop = () => setItemForm(f => ({ ...f, droppedBy: [...f.droppedBy, { mobSlug: '', dropRate: '' }] }))
  const handleDropChange = (i: number, k: 'mobSlug'|'dropRate', v: string) => setItemForm(f => ({
    ...f, droppedBy: f.droppedBy.map((d, idx) => idx === i ? { ...d, [k]: v } : d)
  }))
  const handleRemoveDrop = (i: number) => setItemForm(f => ({
    ...f, droppedBy: f.droppedBy.filter((_, idx) => idx !== i)
  }))

  // ══════════════════════════════════════════
  // LOGIN
  // ══════════════════════════════════════════
  if (!authenticated) {
    return (
      <div className={styles.loginWrap}>
        <div className={styles.loginCard}>
          <h1 className={styles.loginTitle}>Admin Panel</h1>
          <p className={styles.loginSub}>Teyvat Archive — Área restrita</p>
          <form onSubmit={login} className={styles.loginForm}>
            <input id="admin-secret-input" type="password" value={secret}
              onChange={e => setSecret(e.target.value)} placeholder="Admin Secret"
              className={styles.input} autoComplete="current-password" required />
            <button id="admin-login-btn" type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Entrar
            </button>
          </form>
          <p className={styles.loginHint}>Valor de <code className={styles.code}>ADMIN_SECRET</code> no <code className={styles.code}>.env.local</code></p>
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════════
  // DASHBOARD
  // ══════════════════════════════════════════
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <div className={styles.headerRow}>
            <div><h1 className={styles.pageTitle}>Admin Panel</h1><p className={styles.pageSub}>Teyvat Archive</p></div>
            <button id="admin-logout-btn" className="btn btn-ghost"
              onClick={() => { setAuthenticated(false); setSecret(''); cancelCharForm() }}>Sair</button>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 'var(--space-6)', paddingBottom: 'var(--space-16)' }}>
        {/* Status */}
        {status && (
          <div className={`${styles.status} ${statusType === 'error' ? styles.statusError : ''}`} role="alert">
            <span>{status}</span>
            <button onClick={() => setStatus('')} className={styles.statusClose}><XIcon size={14} /></button>
          </div>
        )}

        {/* Tabs */}
        <div className="tabs" style={{ marginBottom: 'var(--space-6)' }}>
          {([
          { id: 'items'      as Tab, Icon: PlusIcon,         label: 'Itens',       count: items.length },
            { id: 'weapons'    as Tab, Icon: WeaponIcon,       label: 'Armas',       count: weapons.length },
            { id: 'artifacts'  as Tab, Icon: ArtifactIcon,     label: 'Artefatos',   count: artifacts.length },
            { id: 'characters' as Tab, Icon: CharacterIcon,    label: 'Personagens', count: characters.length },
            { id: 'mobs'       as Tab, Icon: ExternalLinkIcon, label: 'Monstros',    count: mobs.length },
            { id: 'domains'    as Tab, Icon: RefreshIcon,      label: 'Domínios',    count: domains.length },
          ]).map(({ id, Icon, label, count }) => (
            <button key={id} id={`admin-tab-${id}`} className={`tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
              <Icon size={14} /> {label} <span className={styles.tabCount}>{count}</span>
            </button>
          ))}
        </div>

        {/* ═══════════════════════════ CHARACTERS ═══════════════════════════ */}
        {tab === 'characters' && (
          <div>
            <div className={styles.actionRow}>
              <button id="admin-add-btn" className="btn btn-primary"
                onClick={() => { if (showCharForm && !editingSlug) cancelCharForm(); else { cancelCharForm(); setShowCharForm(true) } }}>
                {showCharForm && !editingSlug ? <><XIcon size={14} /> Cancelar</> : <><PlusIcon size={14} /> Adicionar Personagem</>}
              </button>
              <button id="admin-refresh-btn" className="btn btn-ghost" onClick={fetchData} disabled={loading}>
                <RefreshIcon size={14} /> Atualizar
              </button>
            </div>

            {showCharForm && (
              <form onSubmit={submitChar} className={styles.form}>
                <div className={styles.formTitleRow}>
                  <h2 className={styles.formTitle}>{editingSlug ? `Editando: ${charForm.name || editingSlug}` : 'Novo Personagem'}</h2>
                  {editingSlug && <span className={styles.editBadge}>Modo Edição</span>}
                </div>

                {/* Basic info */}
                <fieldset className={styles.fieldset}>
                  <legend className={styles.legend}>Informações Básicas</legend>
                  <div className={styles.grid3}>
                    {/* Slug */}
                    <div className={styles.field}>
                      <label htmlFor="char-slug" className={styles.label}>Slug <span style={{color:'#ef7a40'}}>*</span></label>
                      <input id="char-slug" className={styles.input} value={charForm.slug}
                        onChange={e => setF('slug', e.target.value)} placeholder="hu-tao" required disabled={Boolean(editingSlug)} />
                    </div>
                    {/* Name pair */}
                    <div className={styles.field}>
                      <label htmlFor="char-name" className={styles.label}>Nome (EN) <span style={{color:'#ef7a40'}}>*</span></label>
                      <input id="char-name" className={styles.input} value={charForm.name}
                        onChange={e => setF('name', e.target.value)} placeholder="Hu Tao" required />
                    </div>
                    {/* URLs */}
                    <div className={styles.field}>
                      <label htmlFor="char-thumbnail" className={styles.label}>Thumbnail URL</label>
                      <input id="char-thumbnail" className={styles.input} value={charForm.thumbnail}
                        onChange={e => setF('thumbnail', e.target.value)} placeholder="https://…" />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="char-splashArt" className={styles.label}>Splash Art URL</label>
                      <input id="char-splashArt" className={styles.input} value={charForm.splashArt}
                        onChange={e => setF('splashArt', e.target.value)} placeholder="https://…" />
                    </div>
                    {/* Gallery Images */}
                    <div className={styles.field} style={{ gridColumn: '1 / -1' }}>
                      <label className={styles.label}>Imagens da Galeria</label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                        {charForm.galleryImages.map((url, i) => (
                          <div key={i} style={{ display: 'flex', gap: 'var(--space-2)' }}>
                            <input
                              className={styles.input}
                              value={url}
                              onChange={e => {
                                const next = [...charForm.galleryImages]
                                next[i] = e.target.value
                                setCharForm(f => ({ ...f, galleryImages: next }))
                              }}
                              placeholder="https://… (imagem promocional)"
                            />
                            <button type="button" className={styles.removeBtn}
                              onClick={() => setCharForm(f => ({ ...f, galleryImages: f.galleryImages.filter((_, j) => j !== i) }))}>
                              <XIcon size={14} />
                            </button>
                          </div>
                        ))}
                        <button type="button" className={styles.addBtn}
                          onClick={() => setCharForm(f => ({ ...f, galleryImages: [...f.galleryImages, ''] }))}>
                          <PlusIcon size={14} /> Adicionar imagem
                        </button>
                      </div>
                    </div>
                    {/* Region pair */}
                    <div className={styles.field}>
                      <label htmlFor="char-region" className={styles.label}>Região (EN)</label>
                      <input id="char-region" className={styles.input} value={charForm.region}
                        onChange={e => setF('region', e.target.value)} placeholder="Liyue" />
                    </div>
                    {/* Constellation pair */}
                    <div className={styles.field}>
                      <label htmlFor="char-constellation" className={styles.label}>Constelação (EN)</label>
                      <input id="char-constellation" className={styles.input} value={charForm.constellation}
                        onChange={e => setF('constellation', e.target.value)} placeholder="Papilio Charontis" />
                    </div>
                    {/* Selects */}
                    <div className={styles.field}>
                      <label htmlFor="char-element" className={styles.label}>Elemento</label>
                      <select id="char-element" className={styles.input} value={charForm.element} onChange={e => setF('element', e.target.value)}>
                        {ELEMENTS.map(el => <option key={el}>{el}</option>)}
                      </select>
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="char-weapon" className={styles.label}>Tipo de Arma</label>
                      <select id="char-weapon" className={styles.input} value={charForm.weaponType} onChange={e => setF('weaponType', e.target.value)}>
                        {WEAPON_TYPES.map(w => <option key={w}>{w}</option>)}
                      </select>
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="char-rarity" className={styles.label}>Raridade</label>
                      <select id="char-rarity" className={styles.input} value={charForm.rarity} onChange={e => setF('rarity', e.target.value)}>
                        <option value="5">5★</option><option value="4">4★</option>
                      </select>
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="char-asc" className={styles.label}>Stat de Ascensão</label>
                      <select id="char-asc" className={styles.input} value={charForm.ascensionStat} onChange={e => setF('ascensionStat', e.target.value)}>
                        <option value="">— Selecionar —</option>
                        {ASCENSION_STATS.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="char-tier" className={styles.label}>Tier</label>
                      <select id="char-tier" className={styles.input} value={charForm.tier} onChange={e => setF('tier', e.target.value)}>
                        {TIERS.map(t => <option key={t} value={t}>{t || '— Sem tier —'}</option>)}
                      </select>
                    </div>
                  </div>


                  {/* Stat Table — dual mode */}
                  <div className={styles.field} style={{ marginTop: '0.75rem', gridColumn: '1 / -1' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                      <label className={styles.label} style={{ margin: 0 }}>Tabela de Dados do Personagem</label>
                      <div style={{ display: 'flex', gap: '4px', background: 'var(--color-surface-2)', borderRadius: 6, padding: 2 }}>
                        <button type="button"
                          style={{ padding: '3px 10px', borderRadius: 4, border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600,
                            background: charForm.statTableMode === 'tsv' ? 'var(--color-accent)' : 'transparent',
                            color: charForm.statTableMode === 'tsv' ? '#fff' : 'var(--text-secondary)' }}
                          onClick={() => {
                            if (charForm.statTableMode === 'manual') {
                              // convert manual → tsv
                              const raw = charForm.statTableManual.map(r => [r.label, ...r.values].join('\t')).join('\n')
                              setCharForm(f => ({ ...f, statTableMode: 'tsv', statTableRaw: raw }))
                            }
                          }}>TSV</button>
                        <button type="button"
                          style={{ padding: '3px 10px', borderRadius: 4, border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600,
                            background: charForm.statTableMode === 'manual' ? 'var(--color-accent)' : 'transparent',
                            color: charForm.statTableMode === 'manual' ? '#fff' : 'var(--text-secondary)' }}
                          onClick={() => {
                            if (charForm.statTableMode === 'tsv') {
                              // convert tsv → manual
                              const rows = charForm.statTableRaw.trim()
                                ? charForm.statTableRaw.trim().split('\n').map(l => { const p = l.split('\t').map(s => s.trim()); return { label: p[0] || '', values: p.slice(1) } })
                                : [{ label: '', values: ['', ''] }]
                              setCharForm(f => ({ ...f, statTableMode: 'manual', statTableManual: rows }))
                            }
                          }}>Manual</button>
                      </div>
                    </div>

                    {charForm.statTableMode === 'tsv' ? (
                      <textarea
                        className={styles.textarea}
                        style={{ minHeight: '120px', fontFamily: 'monospace', fontSize: '0.75rem', whiteSpace: 'pre', resize: 'vertical' }}
                        value={charForm.statTableRaw ?? ''}
                        onChange={e => setF('statTableRaw', e.target.value)}
                        placeholder={`Ascenção\tNível\tVida\tATQ\tDEF\tBônus de Dano Geo\tMateriais de Ascensão\n0\t1\t1030\t20\t68\t0%\t\n20\t2671\t51\t177`}
                      />
                    ) : (
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ borderCollapse: 'collapse', fontSize: '0.78rem', width: '100%' }}>
                          <thead>
                            <tr>
                              <th style={{ padding: '4px 6px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', minWidth: 110, color: 'var(--text-muted)', fontWeight: 600 }}>Label</th>
                              {(charForm.statTableManual[0]?.values ?? ['']).map((_, ci) => (
                                <th key={ci} style={{ padding: '4px 6px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', minWidth: 80, color: 'var(--text-muted)', fontWeight: 600 }}>
                                  Col {ci + 1}
                                  {ci > 0 && <button type="button" style={{ marginLeft: 4, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-danger)', fontSize: '0.7rem' }}
                                    onClick={() => setCharForm(f => ({ ...f, statTableManual: f.statTableManual.map(r => ({ ...r, values: r.values.filter((_, i) => i !== ci) })) }))}>x</button>}
                                </th>
                              ))}
                              <th style={{ padding: '4px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
                                <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-accent)', fontWeight: 700, fontSize: '1rem' }}
                                  onClick={() => setCharForm(f => ({ ...f, statTableManual: f.statTableManual.map(r => ({ ...r, values: [...r.values, ''] })) }))}>+Col</button>
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {charForm.statTableManual.map((row, ri) => (
                              <tr key={ri}>
                                <td style={{ border: '1px solid var(--color-border)', padding: 2 }}>
                                  <input className={styles.input} style={{ margin: 0, fontSize: '0.76rem', padding: '3px 6px' }}
                                    value={row.label} placeholder="Label"
                                    onChange={e => setCharForm(f => { const m = [...f.statTableManual]; m[ri] = { ...m[ri], label: e.target.value }; return { ...f, statTableManual: m } })} />
                                </td>
                                {row.values.map((val, ci) => (
                                  <td key={ci} style={{ border: '1px solid var(--color-border)', padding: 2 }}>
                                    <input className={styles.input} style={{ margin: 0, fontSize: '0.76rem', padding: '3px 6px' }}
                                      value={val} placeholder="—"
                                      onChange={e => setCharForm(f => { const m = [...f.statTableManual]; const vals = [...m[ri].values]; vals[ci] = e.target.value; m[ri] = { ...m[ri], values: vals }; return { ...f, statTableManual: m } })} />
                                  </td>
                                ))}
                                <td style={{ border: '1px solid var(--color-border)', padding: 2, textAlign: 'center' }}>
                                  <button type="button" className={styles.removeBtn}
                                    onClick={() => setCharForm(f => ({ ...f, statTableManual: f.statTableManual.filter((_, i) => i !== ri) }))}>
                                    <XIcon size={12} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <button type="button" className={styles.addBtn} style={{ marginTop: 6 }}
                          onClick={() => setCharForm(f => ({ ...f, statTableManual: [...f.statTableManual, { label: '', values: new Array((f.statTableManual[0]?.values.length) || 2).fill('') }] }))}>
                          <PlusIcon size={12} /> Adicionar Linha
                        </button>
                        {charForm.statTableManual.length === 0 && (
                          <button type="button" className={styles.addBtn} style={{ marginTop: 6, marginLeft: 8 }}
                            onClick={() => setCharForm(f => ({ ...f, statTableManual: [{ label: '', values: ['', ''] }] }))}>
                            <PlusIcon size={12} /> Criar Tabela
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="char-desc-en" className={styles.label}>Description (EN)</label>
                    <textarea id="char-desc-en" className={styles.textarea} value={charForm.description} onChange={e => setF('description', e.target.value)} />
                  </div>
                </fieldset>

                {/* Builds */}
                <fieldset className={styles.fieldset}>
                  <legend className={styles.legend}>Builds</legend>


                  <datalist id="dl-weapons">{weapons.map(w => <option key={w.slug} value={w.name} />)}</datalist>
                  <datalist id="dl-artifacts">{artifacts.map(a => <option key={a.slug} value={a.name} />)}</datalist>
                  <datalist id="dl-characters">{characters.map(c => <option key={c.slug} value={c.name} />)}</datalist>

                  {charForm.builds.map((build, bi) => (
                    <div key={bi} className={styles.buildSection}>
                      <div className={styles.buildHeader}>
                        <span className={styles.buildNum}>Build {bi + 1}</span>
                        {charForm.builds.length > 1 && (
                          <button type="button" className={styles.removeBtn}
                            onClick={() => setCharForm(f => ({ ...f, builds: f.builds.filter((_, i) => i !== bi) }))}>
                            <TrashIcon size={14} /> Remover
                          </button>
                        )}
                      </div>
                      <div className={styles.grid3}>
                        <div className={styles.field}>
                          <label className={styles.label}>Name (EN)</label>
                          <input className={styles.input} value={build.name} onChange={e => setBuildField(bi, 'name', e.target.value)} placeholder="Main DPS" />
                        </div>
                        <div className={styles.field}>
                          <label className={styles.label}>Prioridade</label>
                          <select className={styles.input} value={build.priority} onChange={e => setBuildField(bi, 'priority', e.target.value)}>
                            <option value="1">1 — Best In Slot</option>
                            <option value="2">2 — Boa alternativa</option>
                            <option value="3">3 — Budget / F2P</option>
                          </select>
                        </div>
                      </div>

                      <div className={styles.arrayGroup}>
                        <p className={styles.label}>Artefatos <span className={styles.labelHint}>(ordem de prioridade · suggere cadastrados)</span></p>
                        {build.artifacts.map((a, idx) => (
                          <div key={idx} className={styles.arrayRow}>
                            <input className={styles.input} value={a} list="dl-artifacts"
                              onChange={e => setBuildArr(bi, 'artifacts', idx, e.target.value)} placeholder="Ex: Crimson Witch (4pc)" />
                            <button type="button" className={styles.removeBtn} onClick={() => removeBuildArrItem(bi, 'artifacts', idx)}><XIcon size={13} /></button>
                          </div>
                        ))}
                        <button type="button" className={styles.addBtn} onClick={() => addBuildArrItem(bi, 'artifacts')}><PlusIcon size={13} /> Adicionar artefato</button>
                      </div>

                      <div className={styles.arrayGroup}>
                        <p className={styles.label}>Armas <span className={styles.labelHint}>(ordem de prioridade · sugere cadastradas)</span></p>
                        {build.weapons.map((w, idx) => (
                          <div key={idx} className={styles.arrayRow}>
                            <input className={styles.input} value={w} list="dl-weapons"
                              onChange={e => setBuildArr(bi, 'weapons', idx, e.target.value)} placeholder="Ex: Staff of Homa" />
                            <button type="button" className={styles.removeBtn} onClick={() => removeBuildArrItem(bi, 'weapons', idx)}><XIcon size={13} /></button>
                          </div>
                        ))}
                        <button type="button" className={styles.addBtn} onClick={() => addBuildArrItem(bi, 'weapons')}><PlusIcon size={13} /> Adicionar arma</button>
                      </div>

                      <div className={styles.grid3}>
                        {([['sands', 'Ampulheta (Sands)'], ['goblet', 'Cálice (Goblet)'], ['circlet', 'Coroa (Circlet)']] as const).map(([slot, label]) => (
                          <div key={slot} className={styles.field}>
                            <label className={styles.label}>{label}</label>
                            <input className={styles.input} value={build.mainStats[slot]}
                              onChange={e => setBuildMainStat(bi, slot, e.target.value)} placeholder="Ex: ATK%, CRIT Rate%" />
                          </div>
                        ))}
                      </div>

                      <div className={styles.arrayGroup}>
                        <p className={styles.label}>Substats</p>
                        <div className={styles.substatRow}>
                          {build.substats.map((s, idx) => (
                            <div key={idx} className={styles.arrayRow} style={{ flex: '1 1 180px' }}>
                              <input className={styles.input} value={s} onChange={e => setBuildArr(bi, 'substats', idx, e.target.value)} placeholder="Ex: CRIT Rate%" />
                              <button type="button" className={styles.removeBtn} onClick={() => removeBuildArrItem(bi, 'substats', idx)}><XIcon size={13} /></button>
                            </div>
                          ))}
                        </div>
                        <button type="button" className={styles.addBtn} onClick={() => addBuildArrItem(bi, 'substats')}><PlusIcon size={13} /> Substat</button>
                      </div>

                      <div className={styles.arrayGroup}>
                        <p className={styles.label}>Composição de Time <span className={styles.labelHint}>(opções separadas por vírgula)</span></p>
                        {build.teamComp.map((slot, ti) => (
                          <div key={ti} className={styles.teamRow}>
                            <input className={styles.input} style={{ flex: '0 0 130px' }} value={slot.role} onChange={e => setTeamComp(bi, ti, 'role', e.target.value)} placeholder="Role" />
                            <input className={styles.input} style={{ flex: 1 }} value={slot.options} list="dl-characters" onChange={e => setTeamComp(bi, ti, 'options', e.target.value)} placeholder="Personagens, separados por vírgula" />
                            <input className={styles.input} style={{ flex: '0 0 150px' }} value={slot.notes} onChange={e => setTeamComp(bi, ti, 'notes', e.target.value)} placeholder="Observação" />
                            <button type="button" className={styles.removeBtn} onClick={() => removeTeamSlot(bi, ti)}><XIcon size={13} /></button>
                          </div>
                        ))}
                        <button type="button" className={styles.addBtn} onClick={() => addTeamSlot(bi)}><PlusIcon size={13} /> Slot de time</button>
                      </div>

                      {/* Talent upgrade priority & levels */}

                      <div className={styles.arrayGroup}>
                        <p className={styles.label}>Upgrade de Talentos
                          <span className={styles.labelHint}> — prioridade e level alvo</span>
                        </p>
                        <div className={styles.grid3}>
                          <div className={styles.field}>
                            <label className={styles.label}>Normal Atk. (level)</label>
                            <input type="number" min="1" max="10" className={styles.input}
                              value={(build as any).talentLevels?.normal ?? '9'}
                              onChange={e => setBuildField(bi, 'talentLevels', { ...(build as any).talentLevels, normal: e.target.value } as any)} />
                          </div>
                          <div className={styles.field}>
                            <label className={styles.label}>Elemental Skill (level)</label>
                            <input type="number" min="1" max="10" className={styles.input}
                              value={(build as any).talentLevels?.skill ?? '9'}
                              onChange={e => setBuildField(bi, 'talentLevels', { ...(build as any).talentLevels, skill: e.target.value } as any)} />
                          </div>
                          <div className={styles.field}>
                            <label className={styles.label}>Elemental Burst (level)</label>
                            <input type="number" min="1" max="10" className={styles.input}
                              value={(build as any).talentLevels?.burst ?? '9'}
                              onChange={e => setBuildField(bi, 'talentLevels', { ...(build as any).talentLevels, burst: e.target.value } as any)} />
                          </div>
                        </div>
                      </div>

                      <div className={styles.field}>
                        <label className={styles.label}>Notes (EN)</label>
                        <textarea className={styles.textarea} value={build.notes} onChange={e => setBuildField(bi, 'notes', e.target.value)} placeholder="Tips…" />
                      </div>
                    </div>
                  ))}
                  <button type="button" className="btn btn-ghost" style={{ marginTop: 'var(--space-4)' }}
                    onClick={() => setCharForm(f => ({ ...f, builds: [...f.builds, emptyBuild()] }))}>
                    <PlusIcon size={14} /> Adicionar outra build
                  </button>
                </fieldset>

                {/* Talentos */}
                <fieldset className={styles.fieldset}>
                  <legend className={styles.legend}>Talentos</legend>
                  {charForm.talents.map((talent, ti) => (
                    <div key={ti} className={styles.buildSection}>
                      <div className={styles.buildHeader}>
                        <span className={styles.buildNum}>Talento {ti + 1}</span>
                        <button type="button" className={styles.removeBtn}
                          onClick={() => setCharForm(f => ({ ...f, talents: f.talents.filter((_, i) => i !== ti) }))}>
                          <TrashIcon size={14} /> Remover
                        </button>
                      </div>
                      <div className={styles.grid3}>
                        <div className={styles.field}>
                          <label className={styles.label}>Tipo</label>
                          <select className={styles.input} value={talent.type}
                            onChange={e => setCharForm(f => { const t = [...f.talents]; t[ti] = { ...t[ti], type: e.target.value as any }; return { ...f, talents: t } })}>
                            <option value="Normal">Normal Attack</option>
                            <option value="Skill">Elemental Skill</option>
                            <option value="Burst">Elemental Burst</option>
                            <option value="Passive">Passive</option>
                          </select>
                        </div>
                        <div className={styles.field}>
                          <label className={styles.label}>Nome (EN)</label>
                          <input className={styles.input} value={talent.name}
                            onChange={e => setCharForm(f => { const t = [...f.talents]; t[ti] = { ...t[ti], name: e.target.value }; return { ...f, talents: t } })} />
                        </div>
                      </div>
                      <div className={styles.field}>
                        <label className={styles.label}>Description (EN)</label>
                        <textarea className={styles.textarea} value={talent.description ?? ''}
                          onChange={e => setCharForm(f => { const t = [...f.talents]; t[ti] = { ...t[ti], description: e.target.value }; return { ...f, talents: t } })} />
                      </div>
                      <div className={styles.field} style={{ marginTop: '0.75rem' }}>
                        <label className={styles.label}>Tabela de Status (cole do Excel/Wiki) — <i>Label + Valores por Tab (TSV)</i></label>
                        <textarea className={styles.textarea} style={{ minHeight: '80px', fontFamily: 'monospace', fontSize: '0.75rem', whiteSpace: 'pre' }}
                          value={talent.tableRaw ?? ''}
                          onChange={e => setCharForm(f => { const t = [...f.talents]; t[ti] = { ...t[ti], tableRaw: e.target.value }; return { ...f, talents: t } })}
                          placeholder={`Nível\t1\t2\t3\n1-Hit DMG\t36.7%\t39.7%\t42.7%`} />
                      </div>
                    </div>
                  ))}
                  <button type="button" className="btn btn-ghost" style={{ marginTop: 'var(--space-4)' }}
                    onClick={() => setCharForm(f => ({ ...f, talents: [...f.talents, { type: 'Normal', name: '', description: '', tableRaw: '' }] }))}>
                    <PlusIcon size={14} /> Adicionar Talento
                  </button>
                </fieldset>

                {/* Materiais de Ascensão */}
                <fieldset className={styles.fieldset}>
                  <legend className={styles.legend}>Materiais de Ascensão</legend>
                  {(['ascensionMaterials', 'talentMaterials'] as const).map(matKey => (
                    <div key={matKey} style={{ marginBottom: 'var(--space-4)' }}>
                      <p className={styles.label} style={{ marginBottom: 8 }}>
                        {matKey === 'ascensionMaterials' ? 'Ascensão do Personagem' : 'Upgrade de Talentos'}
                        <span className={styles.labelHint}> — selecione itens já cadastrados</span>
                      </p>
                      {(charForm as any)[matKey].map((mat: any, mi: number) => {
                        const found = items.find(i => i.slug === mat.itemSlug)
                        return (
                          <div key={mi} className={styles.arrayRow} style={{ marginBottom: 6, alignItems: 'center' }}>
                            {found?.thumbnail && <img src={found.thumbnail} alt={found.name} style={{ width: 28, height: 28, objectFit: 'contain', borderRadius: 4, flexShrink: 0 }} />}
                            <select className={styles.input} style={{ flex: 2 }}
                              value={mat.itemSlug}
                              onChange={e => setCharForm(f => {
                                const arr = [...(f as any)[matKey]]
                                arr[mi] = { ...arr[mi], itemSlug: e.target.value }
                                return { ...f, [matKey]: arr }
                              })}>
                              <option value="">Selecione um item...</option>
                              {items.map(it => (
                                <option key={it.slug} value={it.slug}>{it.name} ({it.type}{it.rarity ? ` · ${it.rarity}★` : ''})</option>
                              ))}
                            </select>
                            <input className={styles.input} style={{ flex: '0 0 80px' }} type="number"
                              value={mat.quantity} placeholder="Qtd"
                              onChange={e => setCharForm(f => {
                                const arr = [...(f as any)[matKey]]
                                arr[mi] = { ...arr[mi], quantity: e.target.value }
                                return { ...f, [matKey]: arr }
                              })} />
                            <button type="button" className={styles.removeBtn}
                              onClick={() => setCharForm(f => { const arr = [...(f as any)[matKey]].filter((_: any, i: number) => i !== mi); return { ...f, [matKey]: arr } })}>
                              <XIcon size={13} />
                            </button>
                          </div>
                        )
                      })}
                      <button type="button" className={styles.addBtn}
                        onClick={() => setCharForm(f => ({ ...f, [matKey]: [...(f as any)[matKey], { itemSlug: '', quantity: 1 }] }))}>
                        <PlusIcon size={13} /> Adicionar material
                      </button>
                    </div>
                  ))}
                </fieldset>

                <div className={styles.formActions}>
                  <button id="admin-save-btn" type="submit" className="btn btn-primary">
                    {editingSlug ? 'Salvar Alterações' : 'Criar Personagem'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={cancelCharForm}>Cancelar</button>
                </div>
              </form>
            )}

            {loading ? <p className={styles.loading}>Carregando…</p> : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead><tr><th style={{ width: 48 }} /><th>Nome</th><th>Elemento</th><th>Arma</th><th>Raridade</th><th>Tier</th><th>Ações</th></tr></thead>
                  <tbody>
                    {characters.map(c => (
                      <tr key={c.slug} className={editingSlug === c.slug ? styles.rowEditing : ''}>
                        <td>{c.thumbnail ? <img src={c.thumbnail} alt={c.name} className={styles.thumb} /> : <div className={styles.thumbEmpty} />}</td>
                        <td>
                          <span className={styles.charName}>{c.name}</span>
                          <span className={styles.charSlug} style={{ opacity: 0.4 }}>{c.slug}</span>
                        </td>
                        <td className={`el-${c.element.toLowerCase()}`} style={{ fontWeight: 600, fontSize: '0.825rem' }}>{c.element}</td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{c.weaponType}</td>
                        <td style={{ fontWeight: 700, color: c.rarity === 5 ? 'var(--color-gold)' : '#8b7bc8' }}>{c.rarity}★</td>
                        <td>
                          <select className={styles.tierSelect} value={c.tier ?? ''} onChange={e => updateTier(c.slug, e.target.value)}>
                            {TIERS.map(t => <option key={t} value={t}>{t || '—'}</option>)}
                          </select>
                        </td>
                        <td>
                          <div className={styles.actions}>
                            <button className={styles.editBtn} onClick={() => startEdit(c.slug)} title={`Editar ${c.name}`}><EditIcon size={14} /></button>
                            <a href={`/characters/${c.slug}`} target="_blank" rel="noreferrer" className={styles.viewBtn} title="Ver no site"><ExternalLinkIcon size={13} /></a>
                            <button className={styles.deleteBtn} onClick={() => deleteChar(c.slug, c.name)} title={`Deletar ${c.name}`}><TrashIcon size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {characters.length === 0 && <p className={styles.empty}>Nenhum personagem cadastrado.</p>}
              </div>
            )}
          </div>
        )}

        {/* ═══════════════════════════ WEAPONS ═══════════════════════════ */}
        {tab === 'weapons' && (
          <div>
            <div className={styles.actionRow}>
              <button id="admin-add-weapon-btn" className="btn btn-primary"
                onClick={() => { setShowWeaponForm(v => { if (v) { setWeaponForm(emptyWeapon()); setEditingWeaponSlug(null); return false; } return true; }) }}>
                {showWeaponForm ? <><XIcon size={14} /> Cancelar</> : <><PlusIcon size={14} /> Adicionar Arma</>}
              </button>
              <button className="btn btn-ghost" onClick={fetchData} disabled={loading}><RefreshIcon size={14} /> Atualizar</button>
            </div>

            {showWeaponForm && (
              <form onSubmit={submitWeapon} className={styles.form}>
                <h2 className={styles.formTitle}>Nova Arma</h2>
                <div className={styles.grid3}>
                  {([
                    { key: 'slug',      label: 'Slug (auto)', ph: 'staff-of-homa' },
                    { key: 'name',      label: 'Nome (EN)',   ph: 'Staff of Homa', req: true },
                    { key: 'thumbnail', label: 'Thumbnail URL', ph: 'https://…' },
                    { key: 'baseAtk',   label: 'ATK Base',   ph: '46',  type: 'number' },
                    { key: 'maxAtk',    label: 'ATK Máx (Lv.90)', ph: '608', type: 'number' },
                    { key: 'subStat',   label: 'Substat',    ph: 'CRIT DMG%' },
                    { key: 'subStatValue', label: 'Substat Valor', ph: '14.4%' },
                  ] as any[]).map(({ key, label, ph, req, type }) => (
                    <div key={key} className={styles.field}>
                      <label htmlFor={`w-${key}`} className={styles.label}>{label}</label>
                      <input id={`w-${key}`} type={type ?? 'text'} className={styles.input} value={(weaponForm as any)[key]}
                        onChange={e => setWF(key, e.target.value)} placeholder={ph} required={req} />
                    </div>
                  ))}
                  <div className={styles.field}>
                    <label htmlFor="w-type" className={styles.label}>Tipo</label>
                    <select id="w-type" className={styles.input} value={weaponForm.type} onChange={e => setWF('type', e.target.value)}>
                      {WEAPON_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="w-rarity" className={styles.label}>Raridade</label>
                    <select id="w-rarity" className={styles.input} value={weaponForm.rarity} onChange={e => setWF('rarity', e.target.value)}>
                      {RARITIES_W.map(r => <option key={r} value={r}>{r}★</option>)}
                    </select>
                  </div>
                </div>
                <div className={styles.field}>
                  <label htmlFor="w-passive-en" className={styles.label}>Passive (EN)</label>
                  <textarea id="w-passive-en" className={styles.textarea} value={weaponForm.passive} onChange={e => setWF('passive', e.target.value)} placeholder="Passive description in English…" />
                </div>

                {/* Materiais de Ascensão da Arma */}
                <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', background: 'var(--color-surface-2)', borderRadius: 'var(--space-2)' }}>
                  <h3 className={styles.label} style={{ marginBottom: 'var(--space-4)' }}>Materiais de Ascensão</h3>
                  {weaponForm.ascensionMaterials.map((mat, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '8px', alignItems: 'end', marginBottom: 'var(--space-2)' }}>
                      <div className={styles.field}>
                        <label className={styles.label}>Item</label>
                        <select className={styles.input} value={mat.itemSlug} onChange={e => handleWeaponMatChange(i, 'itemSlug', e.target.value)}>
                          <option value="">Selecione um item...</option>
                          {items.map(it => <option key={it.slug} value={it.slug}>{it.name} ({it.slug})</option>)}
                        </select>
                      </div>
                      <div className={styles.field} style={{ minWidth: 80 }}>
                        <label className={styles.label}>Qtd</label>
                        <input className={styles.input} type="number" value={mat.amount} onChange={e => handleWeaponMatChange(i, 'amount', e.target.value)} placeholder="1" />
                      </div>
                      <button type="button" className={styles.deleteBtn} onClick={() => handleRemoveWeaponMat(i)} style={{ marginBottom: '2px', flexShrink: 0 }}><TrashIcon size={14} /></button>
                    </div>
                  ))}
                  <button type="button" className="btn btn-ghost" onClick={handleAddWeaponMat} style={{ marginTop: 'var(--space-2)' }}><PlusIcon size={14} /> Adicionar Material</button>
                </div>

                <div className={styles.formActions}>
                  <button type="submit" className="btn btn-primary">Salvar Arma</button>
                  <button type="button" className="btn btn-ghost" onClick={() => { setShowWeaponForm(false); setWeaponForm(emptyWeapon()) }}>Cancelar</button>
                </div>
              </form>
            )}

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th style={{ width: 48 }} /><th>Nome</th><th>Tipo</th><th>Raridade</th><th>ATK Base</th><th>ATK Máx</th><th>Substat</th><th>Ações</th></tr></thead>
                <tbody>
                  {weapons.map(w => (
                    <tr key={w.slug}>
                      <td>{w.thumbnail ? <img src={w.thumbnail} alt={w.name} className={styles.thumb} /> : <div className={styles.thumbEmpty} />}</td>
                      <td><span className={styles.charName}>{w.name}</span><span className={styles.charSlug} style={{ opacity: 0.4 }}>{w.slug}</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{w.type}</td>
                      <td style={{ fontWeight: 700, color: w.rarity === 5 ? 'var(--color-gold)' : '#8b7bc8' }}>{w.rarity}★</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{w.baseAtk ?? '—'}</td>
                      <td style={{ color: 'var(--text-primary)', fontSize: '0.8rem', fontWeight: 600 }}>{w.maxAtk ?? '—'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{w.subStat ?? '—'}</td>
                      <td style={{ display: 'flex', gap: '4px' }}>
                        <button className={styles.deleteBtn} type="button" onClick={() => handleEditWeapon(w.slug)} title={`Editar ${w.name}`}><EditIcon size={14} /></button>
                        <button className={styles.deleteBtn} type="button" onClick={() => deleteWeapon(w.slug, w.name)} title={`Deletar ${w.name}`}><TrashIcon size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {weapons.length === 0 && <p className={styles.empty}>Nenhuma arma cadastrada. Adicione a primeira acima.</p>}
            </div>
          </div>
        )}

        {/* ═══════════════════════════ ARTIFACTS ═══════════════════════════ */}
        {tab === 'artifacts' && (
          <div>
            <div className={styles.actionRow}>
              <button id="admin-add-artifact-btn" className="btn btn-primary"
                onClick={() => { setShowArtifactForm(v => { if (v) { setArtifactForm(emptyArtifact()); setEditingArtifactSlug(null); return false; } return true; }) }}>
                {showArtifactForm ? <><XIcon size={14} /> Cancelar</> : <><PlusIcon size={14} /> Adicionar Artefato</>}
              </button>
              <button className="btn btn-ghost" onClick={fetchData} disabled={loading}><RefreshIcon size={14} /> Atualizar</button>
            </div>

            {showArtifactForm && (
              <form onSubmit={submitArtifact} className={styles.form}>
                <h2 className={styles.formTitle}>Novo Artefato (Set)</h2>
                <div className={styles.grid3}>
                  {([
                    { key: 'slug',      label: 'Slug (auto)', ph: 'crimson-witch' },
                    { key: 'name',      label: 'Nome (EN)',   ph: 'Crimson Witch of Flames', req: true },
                    { key: 'thumbnail', label: 'Thumbnail URL', ph: 'https://…' },
                    { key: 'domain',    label: 'Domínio',    ph: 'Hidden Palace of Zhou Formula' },
                  ] as any[]).map(({ key, label, ph, req }) => (
                    <div key={key} className={styles.field}>
                      <label htmlFor={`a-${key}`} className={styles.label}>{label}</label>
                      <input id={`a-${key}`} className={styles.input} value={(artifactForm as any)[key]}
                        onChange={e => setAF(key, e.target.value)} placeholder={ph} required={req} />
                    </div>
                  ))}
                </div>
                <div className={styles.grid2}>
                  <div className={styles.field}>
                    <label htmlFor="a-set2-en" className={styles.label}>2-piece Bonus (EN)</label>
                    <textarea id="a-set2-en" className={styles.textarea} value={artifactForm.set2Bonus} onChange={e => setAF('set2Bonus', e.target.value)} placeholder="Ex: Pyro DMG Bonus +15%…" />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="a-set4-en" className={styles.label}>4-piece Bonus (EN)</label>
                    <textarea id="a-set4-en" className={styles.textarea} value={artifactForm.set4Bonus} onChange={e => setAF('set4Bonus', e.target.value)} placeholder="4-piece bonus description…" />
                  </div>
                </div>
                <div className={styles.formActions}>
                  <button type="submit" className="btn btn-primary">Salvar Artefato</button>
                  <button type="button" className="btn btn-ghost" onClick={() => { setShowArtifactForm(false); setArtifactForm(emptyArtifact()) }}>Cancelar</button>
                </div>
              </form>
            )}

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th style={{ width: 48 }} /><th>Nome</th><th>Bônus 2pc</th><th>Bônus 4pc</th><th>Ações</th></tr></thead>
                <tbody>
                  {artifacts.map(a => (
                    <tr key={a.slug}>
                      <td>{a.thumbnail ? <img src={a.thumbnail} alt={a.name} className={styles.thumb} /> : <div className={styles.thumbEmpty} />}</td>
                      <td><span className={styles.charName}>{a.name}</span><span className={styles.charSlug} style={{ opacity: 0.4 }}>{a.slug}</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.set2Bonus ?? '—'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.set4Bonus ?? '—'}</td>
                      <td style={{ display: 'flex', gap: '4px' }}>
                        <button className={styles.deleteBtn} type="button" onClick={() => handleEditArtifact(a.slug)} title={`Editar ${a.name}`}><EditIcon size={14} /></button>
                        <button className={styles.deleteBtn} type="button" onClick={() => deleteArtifact(a.slug, a.name)} title={`Deletar ${a.name}`}><TrashIcon size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {artifacts.length === 0 && <p className={styles.empty}>Nenhum artefato cadastrado. Adicione o primeiro acima.</p>}
            </div>
          </div>
        )}

        {/* ═══════════════════════════ ITEMS ═══════════════════════════ */}
        {tab === 'items' && (
          <div>
            <div className={styles.actionRow}>
              <button id="admin-add-item-btn" className="btn btn-primary"
                onClick={() => { setShowItemForm(v => { if (v) { setItemForm(emptyItem()); setEditingItemSlug(null); return false; } return true; }) }}>
                {showItemForm ? <><XIcon size={14} /> Cancelar</> : <><PlusIcon size={14} /> Adicionar Item</>}
              </button>
              <button className="btn btn-ghost" onClick={fetchData} disabled={loading}><RefreshIcon size={14} /> Atualizar</button>
            </div>

            {showItemForm && (
              <form onSubmit={submitItem} className={styles.form}>
                <h2 className={styles.formTitle}>Novo Item de Evolução</h2>
                <div className={styles.grid3}>
                  <div className={styles.field}>
                    <label htmlFor="i-slug" className={styles.label}>Slug (auto)</label>
                    <input id="i-slug" className={styles.input} value={itemForm.slug}
                      onChange={e => setIF('slug', e.target.value)} placeholder="mora" />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="i-name" className={styles.label}>Nome (EN) <span style={{color:'#ef7a40'}}>*</span></label>
                    <input id="i-name" className={styles.input} value={itemForm.name}
                      onChange={e => setIF('name', e.target.value)} placeholder="Slime Condensate" required />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="i-type" className={styles.label}>Tipo</label>
                    <select id="i-type" className={styles.input} value={itemForm.type} onChange={e => setIF('type', e.target.value)}>
                      <option value="common">Common</option>
                      <option value="elite">Elite</option>
                      <option value="local">Local Specialty</option>
                      <option value="boss">Boss Drop</option>
                      <option value="weekly">Weekly Boss</option>
                      <option value="gem">Gem</option>
                      <option value="book">Talent Book</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="i-rarity" className={styles.label}>Raridade</label>
                    <select id="i-rarity" className={styles.input} value={itemForm.rarity} onChange={e => setIF('rarity', e.target.value)}>
                      {['1','2','3','4','5'].map(r => <option key={r} value={r}>{r}★</option>)}
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="i-thumb" className={styles.label}>Thumbnail URL</label>
                    <input id="i-thumb" className={styles.input} value={itemForm.thumbnail}
                      onChange={e => setIF('thumbnail', e.target.value)} placeholder="https://…" />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="i-source" className={styles.label}>Fonte (EN)</label>
                    <input id="i-source" className={styles.input} value={itemForm.source}
                      onChange={e => setIF('source', e.target.value)} placeholder="Dropped by Slimes" />
                  </div>
                </div>
                <div className={styles.field}>
                  <label htmlFor="i-desc-en" className={styles.label}>Lore / Description (EN)</label>
                  <textarea id="i-desc-en" className={styles.textarea} value={itemForm.description}
                    onChange={e => setIF('description', e.target.value)} placeholder="Lore or description in English…" />
                </div>

                {/* Array: droppedBy */}
                <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', background: 'var(--color-surface-2)', borderRadius: 'var(--space-2)' }}>
                  <h3 className={styles.label} style={{ marginBottom: 'var(--space-4)' }}>Dropado por (Monstros/Chefes)</h3>
                  {itemForm.droppedBy.map((d, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '8px', alignItems: 'end', marginBottom: 'var(--space-2)' }}>
                      <div className={styles.field}>
                        <label className={styles.label}>Monstro</label>
                        <select className={styles.input} value={d.mobSlug} onChange={e => handleDropChange(i, 'mobSlug', e.target.value)}>
                          <option value="">Selecione um monstro...</option>
                          {mobs.map(m => <option key={m.slug} value={m.slug}>{m.name}</option>)}
                        </select>
                      </div>
                      <div className={styles.field}>
                        <label className={styles.label}>Condição / Taxa</label>
                        <input className={styles.input} value={d.dropRate} onChange={e => handleDropChange(i, 'dropRate', e.target.value)} placeholder="Ex: Nv. 60+" />
                      </div>
                      <button type="button" className={styles.deleteBtn} onClick={() => handleRemoveDrop(i)} style={{ marginBottom: '2px', flexShrink: 0 }}><TrashIcon size={14} /></button>
                    </div>
                  ))}
                  <button type="button" className="btn btn-ghost" onClick={handleAddDrop} style={{ marginTop: 'var(--space-2)' }}><PlusIcon size={14} /> Adicionar Monstro</button>
                </div>

                {/* Domínios de origem */}
                <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', background: 'var(--color-surface-2)', borderRadius: 'var(--space-2)' }}>
                  <h3 className={styles.label} style={{ marginBottom: 'var(--space-4)' }}>Domínios que dropam este item</h3>
                  {itemForm.domainSlugs.map((ds, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px', alignItems: 'end', marginBottom: 'var(--space-2)' }}>
                      <select className={styles.input} value={ds} onChange={e => setItemForm(f => { const arr = [...f.domainSlugs]; arr[i] = e.target.value; return { ...f, domainSlugs: arr } })}>
                        <option value="">Selecione um domínio...</option>
                        {domains.map(d => <option key={d.slug} value={d.slug}>{d.name}</option>)}
                      </select>
                      <button type="button" className={styles.deleteBtn} onClick={() => setItemForm(f => ({ ...f, domainSlugs: f.domainSlugs.filter((_, idx) => idx !== i) }))} style={{ marginBottom: '2px' }}><TrashIcon size={14} /></button>
                    </div>
                  ))}
                  <button type="button" className="btn btn-ghost" onClick={() => setItemForm(f => ({ ...f, domainSlugs: [...f.domainSlugs, ''] }))} style={{ marginTop: 'var(--space-2)' }}><PlusIcon size={14} /> Adicionar Domínio</button>
                </div>

                {/* Craft Recipes */}
                <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', background: 'var(--color-surface-2)', borderRadius: 'var(--space-2)' }}>
                  <h3 className={styles.label} style={{ marginBottom: 'var(--space-4)' }}>
                    Receitas de Síntese / Crafting Recipes
                    <span className={styles.labelHint}> — bancada, forja, strongbox, transformador</span>
                  </h3>

                  {itemForm.craftRecipes.map((recipe, ri) => (
                    <div key={ri} style={{ background: 'var(--color-surface-3)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>Receita {ri + 1}</span>
                        <button type="button" className={styles.removeBtn}
                          onClick={() => setItemForm(f => ({ ...f, craftRecipes: f.craftRecipes.filter((_, i) => i !== ri) }))}>
                          <XIcon size={13} />
                        </button>
                      </div>

                      {/* Station + meta */}
                      <div className={styles.grid3} style={{ marginBottom: 'var(--space-3)' }}>
                        <div className={styles.field}>
                          <label className={styles.label}>Estação de Craft</label>
                          <select className={styles.input} value={recipe.station}
                            onChange={e => setItemForm(f => { const r = [...f.craftRecipes]; r[ri] = { ...r[ri], station: e.target.value }; return { ...f, craftRecipes: r } })}>
                            {CRAFT_STATIONS.map(s => (
                              <option key={s} value={s}>{CRAFT_STATION_LABELS[s]}</option>
                            ))}
                          </select>
                        </div>
                        <div className={styles.field}>
                          <label className={styles.label}>Custo em Mora</label>
                          <input className={styles.input} type="number" min="0" value={recipe.moraCost}
                            onChange={e => setItemForm(f => { const r = [...f.craftRecipes]; r[ri] = { ...r[ri], moraCost: e.target.value }; return { ...f, craftRecipes: r } })}
                            placeholder="500" />
                        </div>
                        <div className={styles.field}>
                          <label className={styles.label}>Quantidade produzida</label>
                          <input className={styles.input} type="number" min="1" value={recipe.outputQuantity}
                            onChange={e => setItemForm(f => { const r = [...f.craftRecipes]; r[ri] = { ...r[ri], outputQuantity: e.target.value }; return { ...f, craftRecipes: r } })}
                            placeholder="1" />
                        </div>
                        {recipe.station === 'forge' && (
                          <div className={styles.field}>
                            <label className={styles.label}>Tempo de Forja (minutos)</label>
                            <input className={styles.input} type="number" min="0" value={recipe.craftingTime}
                              onChange={e => setItemForm(f => { const r = [...f.craftRecipes]; r[ri] = { ...r[ri], craftingTime: e.target.value }; return { ...f, craftRecipes: r } })}
                              placeholder="600 (= 10h)" />
                          </div>
                        )}
                      </div>

                      {/* Ingredients */}
                      <div style={{ marginBottom: 'var(--space-3)' }}>
                        <p className={styles.label} style={{ marginBottom: 8 }}>Ingredientes</p>
                        {recipe.inputs.map((inp, ii) => (
                          <div key={ii} style={{ display: 'grid', gridTemplateColumns: '1fr 80px auto', gap: '8px', alignItems: 'end', marginBottom: 'var(--space-2)' }}>
                            <select className={styles.input} value={inp.itemSlug}
                              onChange={e => setItemForm(f => {
                                const r = [...f.craftRecipes]
                                const inputs = [...r[ri].inputs]; inputs[ii] = { ...inputs[ii], itemSlug: e.target.value }
                                r[ri] = { ...r[ri], inputs }; return { ...f, craftRecipes: r }
                              })}>
                              <option value="">Selecione um item...</option>
                              {items.map(it => <option key={it.slug} value={it.slug}>{it.name} ({it.slug})</option>)}
                            </select>
                            <input className={styles.input} type="number" min="1" value={inp.quantity} placeholder="1"
                              onChange={e => setItemForm(f => {
                                const r = [...f.craftRecipes]
                                const inputs = [...r[ri].inputs]; inputs[ii] = { ...inputs[ii], quantity: e.target.value }
                                r[ri] = { ...r[ri], inputs }; return { ...f, craftRecipes: r }
                              })} />
                            <button type="button" className={styles.removeBtn}
                              onClick={() => setItemForm(f => {
                                const r = [...f.craftRecipes]
                                r[ri] = { ...r[ri], inputs: r[ri].inputs.filter((_, i) => i !== ii) }
                                return { ...f, craftRecipes: r }
                              })}>
                              <XIcon size={13} />
                            </button>
                          </div>
                        ))}
                        <button type="button" className={styles.addBtn}
                          onClick={() => setItemForm(f => {
                            const r = [...f.craftRecipes]
                            r[ri] = { ...r[ri], inputs: [...r[ri].inputs, { itemSlug: '', quantity: '1' }] }
                            return { ...f, craftRecipes: r }
                          })}>
                          <PlusIcon size={13} /> Adicionar ingrediente
                        </button>
                      </div>

                      {/* Notes */}
                      <div className={styles.field}>
                        <label className={styles.label}>Observações (ex: blueprint necessário, strongbox específica…)</label>
                        <input className={styles.input} value={recipe.notes}
                          onChange={e => setItemForm(f => { const r = [...f.craftRecipes]; r[ri] = { ...r[ri], notes: e.target.value }; return { ...f, craftRecipes: r } })}
                          placeholder="Ex: Requer Blueprint · Hidden Palace of Zhou Formula strongbox" />
                      </div>
                    </div>
                  ))}

                  <button type="button" className="btn btn-ghost"
                    onClick={() => setItemForm(f => ({ ...f, craftRecipes: [...f.craftRecipes, emptyRecipe()] }))}>
                    <PlusIcon size={14} /> Adicionar Receita
                  </button>
                </div>

                <div className={styles.formActions} style={{ marginTop: 'var(--space-6)' }}>
                  <button type="submit" className="btn btn-primary">Salvar Item</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowItemForm(false)}>Cancelar</button>
                </div>
              </form>
            )}

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th style={{ width: 48 }} /><th>Nome</th><th>Tipo</th><th>Raridade</th><th>Fonte</th><th>Ações</th></tr></thead>
                <tbody>
                  {items.map(item => (
                    <tr key={item.slug}>
                      <td>{item.thumbnail ? <img src={item.thumbnail} alt={item.name} className={styles.thumb} /> : <div className={styles.thumbEmpty} />}</td>
                      <td><span className={styles.charName}>{item.name}</span><span className={styles.charSlug} style={{ opacity: 0.4 }}>{item.slug}</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'capitalize' }}>{item.type}</td>
                      <td style={{ fontWeight: 700, color: item.rarity === 5 ? 'var(--color-gold)' : item.rarity === 4 ? '#8b7bc8' : 'var(--text-muted)' }}>{item.rarity ? `${item.rarity}★` : '—'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                        {[
                          ...(item.droppedBy?.map(d => mobs.find(m => m.slug === d.mobSlug)?.name || d.mobSlug) ?? []),
                          ...(item.domainSlugs?.map(ds => domains.find(d => d.slug === ds)?.name || ds) ?? []),
                        ].join(', ') || '—'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button className={styles.deleteBtn} type="button" onClick={() => handleEditItem(item.slug)} title={`Editar ${item.name}`}><EditIcon size={14} /></button>
                          <button className={styles.deleteBtn} type="button" onClick={() => deleteItem(item.slug, item.name)} title={`Deletar ${item.name}`}><TrashIcon size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length === 0 && <p className={styles.empty}>Nenhum item cadastrado.</p>}
            </div>
          </div>
        )}

        {/* ═══════════════════════════ MOBS ═══════════════════════════ */}
        {tab === 'mobs' && (
          <div>
            <div className={styles.actionRow}>
              <button id="admin-add-mob-btn" className="btn btn-primary"
                onClick={() => { setShowMobForm(v => { if (v) { setMobForm(emptyMob()); setEditingMobSlug(null); return false; } return true; }) }}>
                {showMobForm ? <><XIcon size={14} /> Cancelar</> : <><PlusIcon size={14} /> Adicionar Monstro</>}
              </button>
              <button className="btn btn-ghost" onClick={fetchData} disabled={loading}><RefreshIcon size={14} /> Atualizar</button>
            </div>

            {showMobForm && (
              <form onSubmit={submitMob} className={styles.form}>
                <h2 className={styles.formTitle}>{editingMobSlug ? 'Editar Monstro' : 'Novo Monstro / Chefe'}</h2>

                {/* ── Basic fields ── */}
                <div className={styles.grid3}>
                  <div className={styles.field}>
                    <label htmlFor="m-slug" className={styles.label}>Slug (auto)</label>
                    <input id="m-slug" className={styles.input} value={mobForm.slug}
                      onChange={e => setMF('slug', e.target.value)} placeholder="hydro-slime" />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="m-name" className={styles.label}>Nome (EN) <span style={{color:'#ef7a40'}}>*</span></label>
                    <input id="m-name" className={styles.input} value={mobForm.name}
                      onChange={e => setMF('name', e.target.value)} placeholder="Hydro Slime" required />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="m-type" className={styles.label}>Tipo</label>
                    <select id="m-type" className={styles.input} value={mobForm.type} onChange={e => setMF('type', e.target.value)}>
                      <option value="common">Comum</option>
                      <option value="elite">Elite</option>
                      <option value="boss">Chefe Normal</option>
                      <option value="weekly">Chefe Semanal</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="m-thumb" className={styles.label}>Thumbnail URL</label>
                    <input id="m-thumb" className={styles.input} value={mobForm.thumbnail}
                      onChange={e => setMF('thumbnail', e.target.value)} placeholder="https://…" />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="m-region" className={styles.label}>Região (EN)</label>
                    <input id="m-region" className={styles.input} value={mobForm.region}
                      onChange={e => setMF('region', e.target.value)} placeholder="Liyue" />
                  </div>
                </div>
                <div className={styles.field}>
                  <label htmlFor="m-desc-en" className={styles.label}>Description (EN)</label>
                  <textarea id="m-desc-en" className={styles.textarea} value={mobForm.description} onChange={e => setMF('description', e.target.value)} />
                </div>

                {/* ── Drop tiers ── */}
                <div className={styles.subsection}>
                  <div className={styles.subsectionHeader}>
                    <h3 className={styles.subsectionTitle}>Drops por Nível</h3>
                    <button type="button" className="btn btn-ghost"
                      onClick={() => setMobForm(f => ({ ...f, drops: [...f.drops, emptyMobDropTier()] }))}>
                      <PlusIcon size={13} /> Adicionar faixa
                    </button>
                  </div>
                  <p className={styles.subsectionHint}>
                    Ex: Lv. 1–39 / Lv. 40–59 / Lv. 60+. Para chefes com pool único, use uma faixa sem nível.
                  </p>

                  {mobForm.drops.map((tier, ti) => (
                    <div key={ti} className={styles.phaseBlock}>
                      <div className={styles.phaseBlockHeader}>
                        <span className={styles.phaseNum}>Faixa {ti + 1}</span>
                        <button type="button" className={styles.deleteBtn}
                          onClick={() => setMobForm(f => ({ ...f, drops: f.drops.filter((_, i) => i !== ti) }))}>
                          <XIcon size={12} />
                        </button>
                      </div>

                      <div className={styles.grid3}>
                        <div className={styles.field}>
                          <label className={styles.label}>Label</label>
                          <input className={styles.input} value={tier.tier} placeholder="Lv. 1–39"
                            onChange={e => setMobForm(f => { const d = [...f.drops]; d[ti] = { ...d[ti], tier: e.target.value }; return { ...f, drops: d } })} />
                        </div>
                        <div className={styles.field}>
                          <label className={styles.label}>Nível mín.</label>
                          <input type="number" className={styles.input} value={tier.minLevel} placeholder="1"
                            onChange={e => setMobForm(f => { const d = [...f.drops]; d[ti] = { ...d[ti], minLevel: e.target.value }; return { ...f, drops: d } })} />
                        </div>
                        <div className={styles.field}>
                          <label className={styles.label}>Nível máx.</label>
                          <input type="number" className={styles.input} value={tier.maxLevel} placeholder="39"
                            onChange={e => setMobForm(f => { const d = [...f.drops]; d[ti] = { ...d[ti], maxLevel: e.target.value }; return { ...f, drops: d } })} />
                        </div>
                      </div>

                      <div className={styles.field}>
                        <label className={styles.label}>Itens dropados</label>
                        {tier.items.map((di, ii) => (
                          <div key={ii} className={styles.matRow}>
                            <select className={styles.input} value={di.itemSlug}
                              onChange={e => setMobForm(f => {
                                const d = [...f.drops]; const its = [...d[ti].items]
                                its[ii] = { ...its[ii], itemSlug: e.target.value }
                                d[ti] = { ...d[ti], items: its }; return { ...f, drops: d }
                              })}>
                              <option value="">— Selecione item —</option>
                              {items.map(it => <option key={it.slug} value={it.slug}>{it.name}</option>)}
                            </select>
                            <input className={styles.input} style={{ width: 90 }} value={di.dropRate} placeholder="100%"
                              onChange={e => setMobForm(f => {
                                const d = [...f.drops]; const its = [...d[ti].items]
                                its[ii] = { ...its[ii], dropRate: e.target.value }
                                d[ti] = { ...d[ti], items: its }; return { ...f, drops: d }
                              })} />
                            <button type="button" className={styles.deleteBtn}
                              onClick={() => setMobForm(f => {
                                const d = [...f.drops]; d[ti] = { ...d[ti], items: d[ti].items.filter((_, i) => i !== ii) }; return { ...f, drops: d }
                              })}><XIcon size={12} /></button>
                          </div>
                        ))}
                        <button type="button" className="btn btn-ghost" style={{ marginTop: 4 }}
                          onClick={() => setMobForm(f => {
                            const d = [...f.drops]; d[ti] = { ...d[ti], items: [...d[ti].items, emptyMobDropItem()] }; return { ...f, drops: d }
                          })}>
                          <PlusIcon size={12} /> Adicionar item
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.formActions}>
                  <button type="submit" className="btn btn-primary">Salvar Monstro</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowMobForm(false)}>Cancelar</button>
                </div>
              </form>
            )}

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th style={{ width: 48 }} /><th>Nome</th><th>Tipo</th><th>Ações</th></tr></thead>
                <tbody>
                  {mobs.map(m => (
                    <tr key={m.slug}>
                      <td>{m.thumbnail ? <img src={m.thumbnail} alt={m.name} className={styles.thumb} /> : <div className={styles.thumbEmpty} />}</td>
                      <td><span className={styles.charName}>{m.name}</span><span className={styles.charSlug} style={{ opacity: 0.4 }}>{m.slug}</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'capitalize' }}>{m.type}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button className={styles.deleteBtn} type="button" onClick={() => handleEditMob(m.slug)} title={`Editar ${m.name}`}><EditIcon size={14} /></button>
                          <button className={styles.deleteBtn} type="button" onClick={() => deleteMob(m.slug, m.name)} title={`Deletar ${m.name}`}><TrashIcon size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {mobs.length === 0 && <p className={styles.empty}>Nenhum monstro cadastrado.</p>}
            </div>
          </div>
        )}

        {/* ═══════════════════════════ DOMAINS ═══════════════════════════ */}
        {tab === 'domains' && (
          <div>
            <div className={styles.actionRow}>
              <button id="admin-add-domain-btn" className="btn btn-primary"
                onClick={() => { setShowDomainForm(v => { if (v) { setDomainForm(emptyDomain()); setEditingDomainSlug(null); return false; } return true; }) }}>
                {showDomainForm ? <><XIcon size={14} /> Cancelar</> : <><PlusIcon size={14} /> Adicionar Domínio</>}
              </button>
              <button className="btn btn-ghost" onClick={fetchData} disabled={loading}><RefreshIcon size={14} /> Atualizar</button>
            </div>

            {showDomainForm && (
              <form onSubmit={submitDomain} className={styles.form}>
                <h2 className={styles.formTitle}>{editingDomainSlug ? 'Editar Domínio' : 'Novo Domínio'}</h2>
                <div className={styles.grid3}>
                  <div className={styles.field}>
                    <label className={styles.label}>Slug (auto)</label>
                    <input className={styles.input} value={domainForm.slug} onChange={e => setDF('slug', e.target.value)} required disabled={!!editingDomainSlug} />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Nome (EN) <span style={{color:'#ef7a40'}}>*</span></label>
                    <input className={styles.input} value={domainForm.name} onChange={e => setDF('name', e.target.value)} required />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Thumbnail URL</label>
                    <input className={styles.input} value={domainForm.thumbnail} onChange={e => setDF('thumbnail', e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Região (EN)</label>
                    <input className={styles.input} value={domainForm.region} onChange={e => setDF('region', e.target.value)} />
                  </div>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Description (EN)</label>
                  <textarea className={styles.textarea} value={domainForm.description} onChange={e => setDF('description', e.target.value)} />
                </div>

                <div className={styles.field} style={{ marginTop: 'var(--space-4)' }}>
                  <label className={styles.label}>Tipos de Drop (Selecione todos aplicáveis)</label>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                    {['artifacts', 'weapons', 'talent', 'weapon_ascension', 'trounce', 'one_time'].map(type => (
                      <label key={type} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                        <input type="checkbox" checked={domainForm.types.includes(type)} onChange={() => handleDomainTypesChange(type)} />
                        {type.replace('_', ' ').toUpperCase()}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Weekly rotation groups */}
                <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', background: 'var(--color-surface-2)', borderRadius: 'var(--space-2)' }}>
                  <h3 className={styles.label} style={{ marginBottom: 'var(--space-2)' }}>Rotação Semanal / Weekly Rotation</h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }}>Para domínios de talento e ascensão de armas. Grupo 0 = Seg/Qui · 1 = Ter/Sex · 2 = Qua/Sáb.</p>
                  {domainForm.weeklyGroups.map(grp => (
                    <div key={grp.group} style={{ background: 'var(--color-surface)', borderRadius: 'var(--space-2)', padding: 'var(--space-3)', marginBottom: 'var(--space-3)', border: '1px solid var(--color-border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-accent)', minWidth: 80 }}>
                          {['Seg/Qui', 'Ter/Sex', 'Qua/Sáb'][grp.group]}
                        </span>
                        <input
                          className={styles.input}
                          style={{ flex: 1, minWidth: 160 }}
                          placeholder="Rótulo opcional (ex: Liberdade, Resistência, Balada)"
                          value={grp.label}
                          onChange={e => handleWeeklyGroupLabel(grp.group, e.target.value)}
                        />
                      </div>
                      {grp.drops.map((drop, di) => (
                        <div key={di} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px', alignItems: 'center', marginBottom: 'var(--space-1)' }}>
                          <select className={styles.input} value={drop.itemSlug} onChange={e => handleWeeklyGroupDrop(grp.group, di, e.target.value)}>
                            <option value="">Selecione um item...</option>
                            {items.map(it => <option key={it.slug} value={it.slug}>{it.name}</option>)}
                          </select>
                          <button type="button" className={styles.deleteBtn} onClick={() => handleRemoveWeeklyDrop(grp.group, di)}><TrashIcon size={14} /></button>
                        </div>
                      ))}
                      <button type="button" className="btn btn-ghost" onClick={() => handleAddWeeklyDrop(grp.group)} style={{ marginTop: 'var(--space-1)', fontSize: '0.8rem' }}><PlusIcon size={12} /> Adicionar Item</button>
                    </div>
                  ))}
                </div>

                {/* Levels with per-phase drops */}
                <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', background: 'var(--color-surface-2)', borderRadius: 'var(--space-2)' }}>
                  <h3 className={styles.label} style={{ marginBottom: 'var(--space-4)' }}>Níveis de Dificuldade / Difficulty Levels</h3>
                  {domainForm.unlockLevels.map((lvl, li) => (
                    <div key={li} style={{ background: 'var(--color-surface)', borderRadius: 'var(--space-2)', padding: 'var(--space-3)', marginBottom: 'var(--space-4)', border: '1px solid var(--color-border)' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '8px', alignItems: 'end', marginBottom: 'var(--space-3)' }}>
                        <div className={styles.field}>
                          <label className={styles.label}>Nome (ex: I, II, III)</label>
                          <input className={styles.input} value={lvl.levelName} onChange={e => handleDomainLvlChange(li, 'levelName', e.target.value)} />
                        </div>
                        <div className={styles.field}>
                          <label className={styles.label}>AR Requirido</label>
                          <input className={styles.input} type="number" value={lvl.requiredAR} onChange={e => handleDomainLvlChange(li, 'requiredAR', e.target.value)} />
                        </div>
                        <div className={styles.field}>
                          <label className={styles.label}>Nível Recomendado</label>
                          <input className={styles.input} type="number" value={lvl.recommendLevel} onChange={e => handleDomainLvlChange(li, 'recommendLevel', e.target.value)} />
                        </div>
                        <button type="button" className={styles.deleteBtn} onClick={() => handleRemoveDomainLvl(li)} style={{ marginBottom: '2px', flexShrink: 0 }}><TrashIcon size={14} /></button>
                      </div>
                      {/* Per-phase drops */}
                      <div style={{ paddingLeft: 'var(--space-2)', borderLeft: '2px solid var(--color-accent)' }}>
                        <label className={styles.label} style={{ display: 'block', marginBottom: 'var(--space-2)' }}>Drops nesta fase / Drops at this phase</label>
                        {(lvl.drops ?? []).map((drop, di) => (
                          <div key={di} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px', alignItems: 'center', marginBottom: 'var(--space-1)' }}>
                            <select className={styles.input} value={drop.itemSlug} onChange={e => handlePhaseDrop(li, di, e.target.value)}>
                              <option value="">Selecione um item...</option>
                              {artifacts.map(a => <option key={`a-${a.slug}`} value={a.slug}>[Artefato] {a.name}</option>)}
                              {items.map(it => <option key={`i-${it.slug}`} value={it.slug}>{it.name}</option>)}
                            </select>
                            <button type="button" className={styles.deleteBtn} onClick={() => handleRemovePhaseDrop(li, di)}><TrashIcon size={14} /></button>
                          </div>
                        ))}
                        <button type="button" className="btn btn-ghost" onClick={() => handleAddPhaseDrop(li)} style={{ marginTop: 'var(--space-1)', fontSize: '0.8rem' }}><PlusIcon size={12} /> Adicionar Drop</button>
                      </div>
                    </div>
                  ))}
                  <button type="button" className="btn btn-ghost" onClick={handleAddDomainLvl} style={{ marginTop: 'var(--space-2)' }}><PlusIcon size={14} /> Adicionar Nível</button>
                </div>

                <div className={styles.formActions} style={{ marginTop: 'var(--space-6)' }}>
                  <button type="submit" className="btn btn-primary">Salvar Domínio</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowDomainForm(false)}>Cancelar</button>
                </div>
              </form>
            )}

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th style={{ width: 48 }} /><th>Nome</th><th>Tipos</th><th>Região</th><th>Ações</th></tr></thead>
                <tbody>
                  {domains.map(d => (
                    <tr key={d.slug}>
                      <td>{d.thumbnail ? <img src={d.thumbnail} alt={d.name} className={styles.thumb} /> : <div className={styles.thumbEmpty} />}</td>
                      <td><span className={styles.charName}>{d.name}</span><span className={styles.charSlug} style={{ opacity: 0.4 }}>{d.slug}</span></td>
                      <td>{d.types?.join(', ') || '—'}</td>
                      <td>{d.region || '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button className={styles.deleteBtn} type="button" onClick={() => handleEditDomain(d.slug)} title={`Editar ${d.name}`}><EditIcon size={14} /></button>
                          <button className={styles.deleteBtn} type="button" onClick={() => deleteDomain(d.slug, d.name)} title={`Deletar ${d.name}`}><TrashIcon size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {domains.length === 0 && <p className={styles.empty}>Nenhum domínio cadastrado.</p>}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

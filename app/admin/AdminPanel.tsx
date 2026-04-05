'use client'

import { useState, useEffect, FormEvent } from 'react'
import {
  PlusIcon, XIcon, TrashIcon, RefreshIcon,
  CharacterIcon, WeaponIcon, ArtifactIcon,
  ExternalLinkIcon, EditIcon,
} from '@/components/Icons/Icons'
import { ASCENSION_STATS, WEAPON_TYPES, ELEMENTS } from '@/lib/constants'
import styles from './admin.module.css'

type Tab = 'characters' | 'weapons' | 'artifacts' | 'items' | 'mobs' | 'domains'

interface CharacterRow {
  _id: string; slug: string; name: string; namePt: string
  element: string; weaponType: string; rarity: number
  thumbnail: string; tier?: string
}
interface WeaponRow { _id: string; slug: string; name: string; namePt?: string; type: string; rarity: number; thumbnail?: string; baseAtk?: number; maxAtk?: number; subStat?: string; subStatValue?: string; passive?: string; passivePt?: string; description?: string; descriptionPt?: string; ascensionMaterials?: {itemSlug: string; amount?: number}[] }
interface ArtifactRow { _id: string; slug: string; name: string; namePt?: string; thumbnail?: string; domain?: string; set2Bonus?: string; set2BonusPt?: string; set4Bonus?: string; set4BonusPt?: string; }
interface ItemRow { _id: string; slug: string; name: string; namePt?: string; type: string; rarity?: number; thumbnail?: string; description?: string; descriptionPt?: string; source?: string; sourcePt?: string; droppedBy?: { mobSlug: string; dropRate: string }[]; }
interface MobRow { _id: string; slug: string; name: string; namePt?: string; type: string; thumbnail?: string; region?: string; regionPt?: string; description?: string; descriptionPt?: string; }
interface DomainRow { _id: string; slug: string; name: string; namePt?: string; thumbnail?: string; region?: string; regionPt?: string; description?: string; descriptionPt?: string; types?: string[]; drops?: { itemSlug: string, dropRate: string }[]; unlockLevels?: any[]; }

const TIERS = ['', 'SS', 'S', 'A', 'B', 'C']
const RARITIES_W = ['5', '4', '3', '2', '1']

// ─── Empty form builders ────────────────────────────────────────
const emptyBuild = () => ({
  name: '', namePt: '', priority: '1',
  artifacts: [''], weapons: [''],
  mainStats: { sands: '', goblet: '', circlet: '' },
  substats: [''],
  teamComp: [{ role: '', options: '', notes: '' }],
  notes: '', notesPt: '',
  talentPriority: ['Normal', 'Skill', 'Burst'],
  talentLevels: { normal: '9', skill: '9', burst: '9' },
})

const emptyChar = () => ({
  slug: '', name: '', namePt: '',
  element: 'Pyro', weaponType: 'Sword', rarity: '5',
  region: '', regionPt: '', thumbnail: '', splashArt: '',
  description: '', descriptionPt: '',
  constellation: '', constellationPt: '', ascensionStat: '',
  statTableRaw: '',
  tier: '',
  talents: [] as { type: string; name: string; namePt?: string; description?: string; descriptionPt?: string; tableRaw?: string }[],
  ascensionMaterials: [] as { name: string; quantity: number | string }[],
  talentMaterials: [] as { name: string; quantity: number | string }[],
  builds: [emptyBuild()],
})


const emptyWeapon = () => ({
  slug: '', name: '', namePt: '',
  type: 'Sword', rarity: '5',
  thumbnail: '',
  baseAtk: '', maxAtk: '',
  subStat: '', subStatValue: '',
  passive: '', passivePt: '',
  description: '', descriptionPt: '',
  ascensionMaterials: [] as { itemSlug: string; amount: string | number }[],
})

const emptyArtifact = () => ({
  slug: '', name: '', namePt: '',
  thumbnail: '', domain: '',
  set2Bonus: '', set2BonusPt: '',
  set4Bonus: '', set4BonusPt: '',
})

const emptyMob = () => ({
  slug: '', name: '', namePt: '',
  type: 'common', region: '', regionPt: '',
  thumbnail: '', description: '', descriptionPt: '',
})

const emptyDomain = () => ({
  slug: '', name: '', namePt: '',
  thumbnail: '', region: '', regionPt: '',
  description: '', descriptionPt: '',
  types: [] as string[],
  drops: [] as { itemSlug: string; dropRate: string }[],
  unlockLevels: [] as { levelName: string; requiredAR: number | string; recommendLevel: number | string }[]
})

// Restore character from DB into form shape
function charToForm(ch: any) {
  return {
    slug: ch.slug ?? '', name: ch.name ?? '', namePt: ch.namePt ?? '',
    element: ch.element ?? 'Pyro', weaponType: ch.weaponType ?? 'Sword',
    rarity: String(ch.rarity ?? 5),
    region: ch.region ?? '', regionPt: ch.regionPt ?? '',
    thumbnail: ch.thumbnail ?? '', splashArt: ch.splashArt ?? '',
    description: ch.description ?? '', descriptionPt: ch.descriptionPt ?? '',
    constellation: ch.constellation ?? '', constellationPt: ch.constellationPt ?? '',
    ascensionStat: ch.ascensionStat ?? '',
    statTableRaw: ch.statTable?.length ? ch.statTable.map((row: any) => `${row.label}\t${row.values.join('\t')}`).join('\n') : '',
    tier: ch.tier ?? '',
    talents: ch.talents?.length
      ? ch.talents.map((t: any) => ({
          type: t.type ?? 'Normal',
          name: t.name ?? '',
          namePt: t.namePt ?? '',
          description: t.description ?? '',
          descriptionPt: t.descriptionPt ?? '',
          tableRaw: t.table?.length ? t.table.map((row: any) => `${row.label}\t${row.values.join('\t')}`).join('\n') : ''
        }))
      : [],
    ascensionMaterials: ch.ascensionMaterials?.length
      ? ch.ascensionMaterials.map((m: any) => ({ name: m.name ?? '', quantity: m.quantity ?? 1 }))
      : [],
    talentMaterials: ch.talentMaterials?.length
      ? ch.talentMaterials.map((m: any) => ({ name: m.name ?? '', quantity: m.quantity ?? 1 }))
      : [],
    builds: ch.builds?.length
      ? ch.builds.map((b: any) => ({
          name: b.name ?? '', namePt: b.namePt ?? '', priority: String(b.priority ?? 1),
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
          notes: b.notes ?? '', notesPt: b.notesPt ?? '',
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
  const [itemForm, setItemForm] = useState({
    slug: '', name: '', namePt: '', type: 'common', rarity: '3',
    thumbnail: '', description: '', descriptionPt: '', source: '', sourcePt: '',
    droppedBy: [] as { mobSlug: string; dropRate: string }[],
  })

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
    const payload = {
      ...charForm,
      rarity:      parseInt(charForm.rarity),
      statTable: (() => {
        if (!charForm.statTableRaw?.trim()) return [];
        const lines = charForm.statTableRaw.trim().split('\n');
        const result: { label: string; values: string[] }[] = [];
        let numCols = 0;
        
        for (const line of lines) {
          const parts = line.split('\t').map(s => s.trim());
          
          if (result.length === 0) {
            numCols = parts.length;
            result.push({ label: parts[0] || '', values: parts.slice(1) });
            continue;
          }

          if (parts.length === 1 && parts[0] !== '') {
            const lastRow = result[result.length - 1];
            if (lastRow) {
               lastRow.values[lastRow.values.length - 1] += '\n' + parts[0];
            }
          } else if (parts.length < numCols && parts.length > 1) {
             const values = new Array(numCols - 1).fill('');
             for (let i = 0; i < parts.length; i++) {
                values[i] = parts[i];
             }
             result.push({ label: '', values });
          } else {
             result.push({ label: parts[0] || '', values: parts.slice(1) });
          }
        }
        return result;
      })(),
      talents: charForm.talents.map(t => {
        let table;
        if (t.tableRaw?.trim()) {
          table = t.tableRaw.trim().split('\n').map(line => {
            const parts = line.split('\t').map(s => s.trim());
            return { label: parts[0] || '', values: parts.slice(1) };
          });
        }
        const { tableRaw, ...rest } = t;
        return { ...rest, table };
      }),
      builds: charForm.builds.map(b => ({
        ...b, priority: parseInt(b.priority),
        artifacts: b.artifacts.filter(Boolean), weapons: b.weapons.filter(Boolean), substats: b.substats.filter(Boolean),
        teamComp: b.teamComp.map(tc => ({
          role: tc.role,
          options: tc.options.split(',').map(s => s.trim()).filter(Boolean),
          notes: tc.notes,
        })),
      })),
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
      slug: w.slug, name: w.name, namePt: w.namePt || '',
      type: w.type, rarity: String(w.rarity), thumbnail: w.thumbnail || '',
      baseAtk: w.baseAtk ? String(w.baseAtk) : '', maxAtk: w.maxAtk ? String(w.maxAtk) : '',
      subStat: w.subStat || '', subStatValue: w.subStatValue || '',
      passive: w.passive || '', passivePt: w.passivePt || '',
      description: w.description || '', descriptionPt: w.descriptionPt || '',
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
      slug: a.slug, name: a.name, namePt: a.namePt || '',
      thumbnail: a.thumbnail || '', domain: a.domain || '',
      set2Bonus: a.set2Bonus || '', set2BonusPt: a.set2BonusPt || '',
      set4Bonus: a.set4Bonus || '', set4BonusPt: a.set4BonusPt || ''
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
    const payload = { ...itemForm, rarity: parseInt(itemForm.rarity) }
    try {
      const method = editingItemSlug ? 'PUT' : 'POST'
      const url = editingItemSlug ? `/api/items/${editingItemSlug}` : '/api/items'
      const res = await fetch(url, { method, headers: hdrs, body: JSON.stringify(payload) })
      if (res.ok) {
        notify(`Item ${editingItemSlug ? 'atualizado' : 'criado'}!`)
        setShowItemForm(false)
        setEditingItemSlug(null)
        setItemForm({ slug: '', name: '', namePt: '', type: 'common', rarity: '3', thumbnail: '', description: '', descriptionPt: '', source: '', sourcePt: '', droppedBy: [] })
        fetchData()
      } else { const d = await res.json(); notify(`Erro: ${d.error}`, 'error') }
    } catch { notify('Erro de rede.', 'error') }
  }

  const handleEditItem = (slug: string) => {
    const i = items.find(x => x.slug === slug)
    if (!i) return
    setItemForm({
      slug: i.slug, name: i.name, namePt: i.namePt || '', type: i.type || 'common', rarity: String(i.rarity ?? 3),
      thumbnail: i.thumbnail || '', description: i.description || '', descriptionPt: i.descriptionPt || '',
      source: i.source || '', sourcePt: i.sourcePt || '', droppedBy: i.droppedBy || []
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
      const res = await fetch(url, { method, headers: hdrs, body: JSON.stringify(mobForm) })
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
      slug: m.slug, name: m.name, namePt: m.namePt || '', type: m.type || 'common',
      region: m.region || '', regionPt: m.regionPt || '', thumbnail: m.thumbnail || '',
      description: m.description || '', descriptionPt: m.descriptionPt || ''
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
  const handleDomainDropChange = (i: number, k: string, v: string) => setDomainForm(f => ({
    ...f, drops: f.drops.map((d, idx) => idx === i ? { ...d, [k]: v } : d)
  }))
  const handleAddDomainDrop = () => setDomainForm(f => ({ ...f, drops: [...f.drops, { itemSlug: '', dropRate: '' }] }))
  const handleRemoveDomainDrop = (i: number) => setDomainForm(f => ({ ...f, drops: f.drops.filter((_, idx) => idx !== i) }))

  const handleDomainLvlChange = (i: number, k: string, v: string) => setDomainForm(f => ({
    ...f, unlockLevels: f.unlockLevels.map((l, idx) => idx === i ? { ...l, [k]: v } : l)
  }))
  const handleAddDomainLvl = () => setDomainForm(f => ({ ...f, unlockLevels: [...f.unlockLevels, { levelName: '', requiredAR: '', recommendLevel: '' }] }))
  const handleRemoveDomainLvl = (i: number) => setDomainForm(f => ({ ...f, unlockLevels: f.unlockLevels.filter((_, idx) => idx !== i) }))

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
      unlockLevels: domainForm.unlockLevels.map(l => ({ ...l, requiredAR: Number(l.requiredAR) || 0, recommendLevel: Number(l.recommendLevel) || 0 }))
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
    setDomainForm({
      ...emptyDomain(),
      slug: d.slug, name: d.name, namePt: d.namePt || '',
      thumbnail: d.thumbnail || '', region: d.region || '', regionPt: d.regionPt || '',
      description: d.description || '', descriptionPt: d.descriptionPt || '',
      types: d.types || [],
      drops: d.drops ? d.drops.map(x => ({ itemSlug: x.itemSlug, dropRate: x.dropRate || '' })) : [],
      unlockLevels: d.unlockLevels || [] as any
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
          <p className={styles.loginSub}>Genshin Guide — Área restrita</p>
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
            <div><h1 className={styles.pageTitle}>Admin Panel</h1><p className={styles.pageSub}>Genshin Guide</p></div>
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
            { id: 'characters' as Tab, Icon: CharacterIcon, label: 'Personagens', count: characters.length },
            { id: 'weapons'    as Tab, Icon: WeaponIcon,    label: 'Armas',       count: weapons.length },
            { id: 'artifacts'  as Tab, Icon: ArtifactIcon,  label: 'Artefatos',   count: artifacts.length },
            { id: 'items'      as Tab, Icon: PlusIcon,      label: 'Itens',       count: items.length },
            { id: 'mobs'       as Tab, Icon: ExternalLinkIcon, label: 'Monstros', count: mobs.length },
            { id: 'domains'    as Tab, Icon: RefreshIcon,   label: 'Domínios',    count: domains.length },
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
                    <div className={styles.field}>
                      <label htmlFor="char-namePt" className={styles.label}>Nome (PT)</label>
                      <input id="char-namePt" className={styles.input} value={charForm.namePt}
                        onChange={e => setF('namePt', e.target.value)} placeholder="Hu Tao" />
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
                    {/* Region pair */}
                    <div className={styles.field}>
                      <label htmlFor="char-region" className={styles.label}>Região (EN)</label>
                      <input id="char-region" className={styles.input} value={charForm.region}
                        onChange={e => setF('region', e.target.value)} placeholder="Liyue" />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="char-regionPt" className={styles.label}>Região (PT)</label>
                      <input id="char-regionPt" className={styles.input} value={charForm.regionPt}
                        onChange={e => setF('regionPt', e.target.value)} placeholder="Liyue" />
                    </div>
                    {/* Constellation pair */}
                    <div className={styles.field}>
                      <label htmlFor="char-constellation" className={styles.label}>Constelação (EN)</label>
                      <input id="char-constellation" className={styles.input} value={charForm.constellation}
                        onChange={e => setF('constellation', e.target.value)} placeholder="Papilio Charontis" />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="char-constellationPt" className={styles.label}>Constelação (PT)</label>
                      <input id="char-constellationPt" className={styles.input} value={charForm.constellationPt}
                        onChange={e => setF('constellationPt', e.target.value)} placeholder="Papilio Charontis" />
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


                  {/* TSV Stat Table */}
                  <div className={styles.field} style={{ marginTop: '0.75rem', gridColumn: '1 / -1' }}>
                    <label className={styles.label}>
                      Tabela de Dados do Personagem (TSV) — <i>Label + Valores por Tab (Cole da Wiki)</i>
                    </label>
                    <textarea 
                      className={styles.textarea} 
                      style={{ minHeight: '120px', fontFamily: 'monospace', fontSize: '0.75rem', whiteSpace: 'pre', resize: 'vertical' }}
                      value={charForm.statTableRaw ?? ''}
                      onChange={e => setF('statTableRaw', e.target.value)}
                      placeholder={`Ascenção\tNível\tVida\tATQ\tDEF\tBônus de Dano Geo\tMateriais de Ascensão\n0\t1\t1030\t20\t68\t0%\t\n20\t2671\t51\t177`}
                    />
                  </div>

                  <div className={styles.grid2}>
                    <div className={styles.field}>
                      <label htmlFor="char-desc-pt" className={styles.label}>Descrição (PT)</label>
                      <textarea id="char-desc-pt" className={styles.textarea} value={charForm.descriptionPt} onChange={e => setF('descriptionPt', e.target.value)} />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="char-desc-en" className={styles.label}>Description (EN)</label>
                      <textarea id="char-desc-en" className={styles.textarea} value={charForm.description} onChange={e => setF('description', e.target.value)} />
                    </div>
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
                          <label className={styles.label}>Nome (PT)</label>
                          <input className={styles.input} value={build.namePt} onChange={e => setBuildField(bi, 'namePt', e.target.value)} placeholder="DPS Principal" />
                        </div>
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

                      <div className={styles.grid2}>
                        <div className={styles.field}>
                          <label className={styles.label}>Notas (PT)</label>
                          <textarea className={styles.textarea} value={build.notesPt} onChange={e => setBuildField(bi, 'notesPt', e.target.value)} placeholder="Dicas…" />
                        </div>
                        <div className={styles.field}>
                          <label className={styles.label}>Notes (EN)</label>
                          <textarea className={styles.textarea} value={build.notes} onChange={e => setBuildField(bi, 'notes', e.target.value)} placeholder="Tips…" />
                        </div>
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
                        <div className={styles.field}>
                          <label className={styles.label}>Nome (PT)</label>
                          <input className={styles.input} value={talent.namePt ?? ''}
                            onChange={e => setCharForm(f => { const t = [...f.talents]; t[ti] = { ...t[ti], namePt: e.target.value }; return { ...f, talents: t } })} />
                        </div>
                      </div>
                      <div className={styles.grid2}>
                        <div className={styles.field}>
                          <label className={styles.label}>Descrição (PT)</label>
                          <textarea className={styles.textarea} value={talent.descriptionPt ?? ''}
                            onChange={e => setCharForm(f => { const t = [...f.talents]; t[ti] = { ...t[ti], descriptionPt: e.target.value }; return { ...f, talents: t } })} />
                        </div>
                        <div className={styles.field}>
                          <label className={styles.label}>Description (EN)</label>
                          <textarea className={styles.textarea} value={talent.description ?? ''}
                            onChange={e => setCharForm(f => { const t = [...f.talents]; t[ti] = { ...t[ti], description: e.target.value }; return { ...f, talents: t } })} />
                        </div>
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
                    onClick={() => setCharForm(f => ({ ...f, talents: [...f.talents, { type: 'Normal', name: '', namePt: '', description: '', descriptionPt: '', tableRaw: '' }] }))}>
                    <PlusIcon size={14} /> Adicionar Talento
                  </button>
                </fieldset>

                {/* Materiais de Ascensão */}
                <fieldset className={styles.fieldset}>
                  <legend className={styles.legend}>Materiais de Ascensão</legend>
                  <datalist id="dl-items">{items.map(i => <option key={i.slug} value={i.name} />)}</datalist>
                  {(['ascensionMaterials', 'talentMaterials'] as const).map(matKey => (
                    <div key={matKey}>
                      <p className={styles.label} style={{ marginBottom: 8 }}>
                        {matKey === 'ascensionMaterials' ? 'Ascensão do Personagem' : 'Upgrade de Talentos'}
                      </p>
                      {(charForm as any)[matKey].map((mat: any, mi: number) => (
                        <div key={mi} className={styles.arrayRow} style={{ marginBottom: 6 }}>
                          <input className={styles.input} style={{ flex: 2 }} list="dl-items"
                            value={mat.name} placeholder="Item (sugere cadastrados)"
                            onChange={e => setCharForm(f => {
                              const arr = [...(f as any)[matKey]]
                              arr[mi] = { ...arr[mi], name: e.target.value }
                              return { ...f, [matKey]: arr }
                            })} />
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
                      ))}
                      <button type="button" className={styles.addBtn}
                        onClick={() => setCharForm(f => ({ ...f, [matKey]: [...(f as any)[matKey], { name: '', quantity: 1 }] }))}>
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
                          {c.namePt && c.namePt !== c.name && <span className={styles.charSlug}>{c.namePt}</span>}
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
                    { key: 'namePt',    label: 'Nome (PT)',   ph: 'Cajado de Homa' },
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
                <div className={styles.grid2}>
                  <div className={styles.field}>
                    <label htmlFor="w-passive-pt" className={styles.label}>Passiva (PT)</label>
                    <textarea id="w-passive-pt" className={styles.textarea} value={weaponForm.passivePt} onChange={e => setWF('passivePt', e.target.value)} placeholder="Descrição da passiva em português…" />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="w-passive-en" className={styles.label}>Passive (EN)</label>
                    <textarea id="w-passive-en" className={styles.textarea} value={weaponForm.passive} onChange={e => setWF('passive', e.target.value)} placeholder="Passive description in English…" />
                  </div>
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
                    { key: 'namePt',    label: 'Nome (PT)',   ph: 'Bruxa de Chamas Carmesim' },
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
                    <label htmlFor="a-set2-pt" className={styles.label}>Bônus 2 peças (PT)</label>
                    <textarea id="a-set2-pt" className={styles.textarea} value={artifactForm.set2BonusPt} onChange={e => setAF('set2BonusPt', e.target.value)} placeholder="Ex: Vantagem de DMG Pyro +15%…" />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="a-set2-en" className={styles.label}>2-piece Bonus (EN)</label>
                    <textarea id="a-set2-en" className={styles.textarea} value={artifactForm.set2Bonus} onChange={e => setAF('set2Bonus', e.target.value)} placeholder="Ex: Pyro DMG Bonus +15%…" />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="a-set4-pt" className={styles.label}>Bônus 4 peças (PT)</label>
                    <textarea id="a-set4-pt" className={styles.textarea} value={artifactForm.set4BonusPt} onChange={e => setAF('set4BonusPt', e.target.value)} placeholder="Descrição do bônus de 4 peças…" />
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
                onClick={() => { setShowItemForm(v => { if (v) { setItemForm({ slug: '', name: '', namePt: '', type: 'common', rarity: '3', thumbnail: '', description: '', descriptionPt: '', source: '', sourcePt: '', droppedBy: [] }); setEditingItemSlug(null); return false; } return true; }) }}>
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
                    <label htmlFor="i-namePt" className={styles.label}>Nome (PT)</label>
                    <input id="i-namePt" className={styles.input} value={itemForm.namePt}
                      onChange={e => setIF('namePt', e.target.value)} placeholder="Condensado de Slime" />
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
                  <div className={styles.field}>
                    <label htmlFor="i-sourcePt" className={styles.label}>Fonte (PT)</label>
                    <input id="i-sourcePt" className={styles.input} value={itemForm.sourcePt}
                      onChange={e => setIF('sourcePt', e.target.value)} placeholder="Dropado por Slimes" />
                  </div>
                </div>
                <div className={styles.grid2}>
                  <div className={styles.field}>
                    <label htmlFor="i-desc-pt" className={styles.label}>Lore / Descrição (PT)</label>
                    <textarea id="i-desc-pt" className={styles.textarea} value={itemForm.descriptionPt}
                      onChange={e => setIF('descriptionPt', e.target.value)} placeholder="Lore ou descrição em português…" />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="i-desc-en" className={styles.label}>Lore / Description (EN)</label>
                    <textarea id="i-desc-en" className={styles.textarea} value={itemForm.description}
                      onChange={e => setIF('description', e.target.value)} placeholder="Lore or description in English…" />
                  </div>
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
                          {mobs.map(m => <option key={m.slug} value={m.slug}>{m.namePt || m.name}</option>)}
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
                      <td><span className={styles.charName}>{item.name}</span>{item.namePt && <span className={styles.charSlug}>{item.namePt}</span>}<span className={styles.charSlug} style={{ opacity: 0.4 }}>{item.slug}</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'capitalize' }}>{item.type}</td>
                      <td style={{ fontWeight: 700, color: item.rarity === 5 ? 'var(--color-gold)' : item.rarity === 4 ? '#8b7bc8' : 'var(--text-muted)' }}>{item.rarity ? `${item.rarity}★` : '—'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}></td>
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
                <h2 className={styles.formTitle}>Novo Monstro / Chefe</h2>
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
                    <label htmlFor="m-namePt" className={styles.label}>Nome (PT)</label>
                    <input id="m-namePt" className={styles.input} value={mobForm.namePt}
                      onChange={e => setMF('namePt', e.target.value)} placeholder="Slime Hydro" />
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
                  <div className={styles.field}>
                    <label htmlFor="m-regionPt" className={styles.label}>Região (PT)</label>
                    <input id="m-regionPt" className={styles.input} value={mobForm.regionPt}
                      onChange={e => setMF('regionPt', e.target.value)} placeholder="Liyue" />
                  </div>
                </div>
                <div className={styles.grid2}>
                  <div className={styles.field}>
                    <label htmlFor="m-desc-pt" className={styles.label}>Descrição (PT)</label>
                    <textarea id="m-desc-pt" className={styles.textarea} value={mobForm.descriptionPt} onChange={e => setMF('descriptionPt', e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="m-desc-en" className={styles.label}>Description (EN)</label>
                    <textarea id="m-desc-en" className={styles.textarea} value={mobForm.description} onChange={e => setMF('description', e.target.value)} />
                  </div>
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
                      <td><span className={styles.charName}>{m.name}</span>{m.namePt && <span className={styles.charSlug}>{m.namePt}</span>}<span className={styles.charSlug} style={{ opacity: 0.4 }}>{m.slug}</span></td>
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
                    <label className={styles.label}>Nome (PT)</label>
                    <input className={styles.input} value={domainForm.namePt} onChange={e => setDF('namePt', e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Thumbnail URL</label>
                    <input className={styles.input} value={domainForm.thumbnail} onChange={e => setDF('thumbnail', e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Região (EN)</label>
                    <input className={styles.input} value={domainForm.region} onChange={e => setDF('region', e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Região (PT)</label>
                    <input className={styles.input} value={domainForm.regionPt} onChange={e => setDF('regionPt', e.target.value)} />
                  </div>
                </div>

                <div className={styles.grid2}>
                  <div className={styles.field}>
                    <label className={styles.label}>Descrição (PT)</label>
                    <textarea className={styles.textarea} value={domainForm.descriptionPt} onChange={e => setDF('descriptionPt', e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Description (EN)</label>
                    <textarea className={styles.textarea} value={domainForm.description} onChange={e => setDF('description', e.target.value)} />
                  </div>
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

                {/* Levels */}
                <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', background: 'var(--color-surface-2)', borderRadius: 'var(--space-2)' }}>
                  <h3 className={styles.label} style={{ marginBottom: 'var(--space-4)' }}>Níveis de Dificuldade</h3>
                  {domainForm.unlockLevels.map((lvl, index) => (
                    <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '8px', alignItems: 'end', marginBottom: 'var(--space-2)' }}>
                      <div className={styles.field}>
                        <label className={styles.label}>Nome do Nível (ex: I, II, III)</label>
                        <input className={styles.input} value={lvl.levelName} onChange={e => handleDomainLvlChange(index, 'levelName', e.target.value)} />
                      </div>
                      <div className={styles.field}>
                        <label className={styles.label}>AR Requirido</label>
                        <input className={styles.input} type="number" value={lvl.requiredAR} onChange={e => handleDomainLvlChange(index, 'requiredAR', e.target.value)} />
                      </div>
                      <div className={styles.field}>
                        <label className={styles.label}>Nível Recomendado da Equipe</label>
                        <input className={styles.input} type="number" value={lvl.recommendLevel} onChange={e => handleDomainLvlChange(index, 'recommendLevel', e.target.value)} />
                      </div>
                      <button type="button" className={styles.deleteBtn} onClick={() => handleRemoveDomainLvl(index)} style={{ marginBottom: '2px', flexShrink: 0 }}><TrashIcon size={14} /></button>
                    </div>
                  ))}
                  <button type="button" className="btn btn-ghost" onClick={handleAddDomainLvl} style={{ marginTop: 'var(--space-2)' }}><PlusIcon size={14} /> Adicionar Nível</button>
                </div>

                {/* Drops */}
                <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', background: 'var(--color-surface-2)', borderRadius: 'var(--space-2)' }}>
                  <h3 className={styles.label} style={{ marginBottom: 'var(--space-4)' }}>Drops (Artefatos / Armas / Materiais)</h3>
                  {domainForm.drops.map((drop, index) => (
                    <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '8px', alignItems: 'end', marginBottom: 'var(--space-2)' }}>
                      <div className={styles.field}>
                        <label className={styles.label}>Item Slug</label>
                        <input className={styles.input} value={drop.itemSlug} onChange={e => handleDomainDropChange(index, 'itemSlug', e.target.value)} placeholder="ex: crimson-witch" />
                      </div>
                      <div className={styles.field}>
                        <label className={styles.label}>Níveis (Opcional, ex: III, IV)</label>
                        <input className={styles.input} value={drop.dropRate} onChange={e => handleDomainDropChange(index, 'dropRate', e.target.value)} placeholder="ex: Nv. 80+" />
                      </div>
                      <button type="button" className={styles.deleteBtn} onClick={() => handleRemoveDomainDrop(index)} style={{ marginBottom: '2px', flexShrink: 0 }}><TrashIcon size={14} /></button>
                    </div>
                  ))}
                  <button type="button" className="btn btn-ghost" onClick={handleAddDomainDrop} style={{ marginTop: 'var(--space-2)' }}><PlusIcon size={14} /> Adicionar Drop</button>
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
                      <td><span className={styles.charName}>{d.name}</span>{d.namePt && <span className={styles.charSlug}>{d.namePt}</span>}<span className={styles.charSlug} style={{ opacity: 0.4 }}>{d.slug}</span></td>
                      <td>{d.types?.join(', ') || '—'}</td>
                      <td>{d.region || d.regionPt || '—'}</td>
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

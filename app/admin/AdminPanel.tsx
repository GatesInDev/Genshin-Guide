'use client'

import { useState, useEffect, FormEvent } from 'react'
import styles from './admin.module.css'

type Tab = 'characters' | 'weapons' | 'artifacts'

interface Character {
  _id: string
  slug: string
  name: string
  namePt: string
  element: string
  weaponType: string
  rarity: 4 | 5
  thumbnail: string
  tier?: string
}

interface Weapon {
  _id: string
  slug: string
  name: string
  type: string
  rarity: number
  thumbnail: string
}

interface Artifact {
  _id: string
  slug: string
  name: string
  thumbnail: string
}

const ELEMENTS = ['Pyro', 'Hydro', 'Anemo', 'Geo', 'Electro', 'Cryo', 'Dendro']
const WEAPON_TYPES = ['Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst']
const TIERS = ['', 'SS', 'S', 'A', 'B', 'C']

export default function AdminPanel() {
  const [secret, setSecret] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [tab, setTab] = useState<Tab>('characters')
  const [characters, setCharacters] = useState<Character[]>([])
  const [weapons, setWeapons] = useState<Weapon[]>([])
  const [artifacts, setArtifacts] = useState<Artifact[]>([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)

  // Character form state
  const [charForm, setCharForm] = useState({
    slug: '', name: '', namePt: '', element: 'Pyro', weaponType: 'Sword',
    rarity: '5', region: '', thumbnail: '', splashArt: '',
    description: '', descriptionPt: '', constellation: '',
    baseHp: '', baseAtk: '', baseDef: '', ascensionStat: '', tier: '',
  })

  const headers = { 'Content-Type': 'application/json', 'x-admin-secret': secret }

  const fetchData = async () => {
    if (!authenticated) return
    setLoading(true)
    try {
      const [cRes, wRes, aRes] = await Promise.all([
        fetch('/api/characters'),
        fetch('/api/weapons'),
        fetch('/api/artifacts'),
      ])
      const [cData, wData, aData] = await Promise.all([cRes.json(), wRes.json(), aRes.json()])
      setCharacters(cData.characters ?? [])
      setWeapons(wData.weapons ?? [])
      setArtifacts(aData.artifacts ?? [])
    } catch {
      setStatus('Erro ao carregar dados / Error loading data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (authenticated) fetchData() }, [authenticated]) // eslint-disable-line

  const login = (e: FormEvent) => {
    e.preventDefault()
    if (secret.length > 0) setAuthenticated(true)
  }

  const handleCharSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus('Salvando…')
    try {
      const res = await fetch('/api/characters', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...charForm,
          rarity: parseInt(charForm.rarity),
          baseHp: charForm.baseHp ? parseInt(charForm.baseHp) : undefined,
          baseAtk: charForm.baseAtk ? parseInt(charForm.baseAtk) : undefined,
          baseDef: charForm.baseDef ? parseInt(charForm.baseDef) : undefined,
        }),
      })
      if (res.ok) {
        setStatus('✅ Personagem criado! / Character created!')
        setShowForm(false)
        fetchData()
      } else {
        const d = await res.json()
        setStatus(`❌ ${d.error}`)
      }
    } catch {
      setStatus('❌ Erro de rede / Network error')
    }
  }

  const deleteCharacter = async (slug: string) => {
    if (!confirm(`Deletar ${slug}?`)) return
    const res = await fetch(`/api/characters/${slug}`, { method: 'DELETE', headers })
    if (res.ok) { setStatus('Deletado!'); fetchData() }
  }

  const updateTier = async (slug: string, tier: string) => {
    await fetch(`/api/characters/${slug}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ tier }),
    })
    fetchData()
  }

  // Not authenticated
  if (!authenticated) {
    return (
      <div className={styles.loginWrap}>
        <div className={styles.loginCard + ' glass-card'}>
          <h1 className={styles.loginTitle}>Admin Panel</h1>
          <p className={styles.loginSub}>Genshin Guide — Área Restrita / Restricted Area</p>
          <form onSubmit={login} className={styles.loginForm}>
            <input
              id="admin-secret-input"
              type="password"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Admin Secret"
              className={styles.input}
              autoComplete="current-password"
              required
            />
            <button id="admin-login-btn" type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Entrar / Login
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.admin}>
      {/* Header */}
      <div className={styles.adminHeader}>
        <div className="container">
          <div className={styles.adminHeaderInner}>
            <div>
              <h1 className={styles.adminTitle}>Admin Panel</h1>
              <p className={styles.adminSub}>Gerencie os dados do Genshin Guide</p>
            </div>
            <button
              id="admin-logout-btn"
              className="btn btn-ghost"
              onClick={() => { setAuthenticated(false); setSecret('') }}
            >
              Sair / Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: 'var(--space-8) var(--space-6)' }}>
        {/* Status message */}
        {status && (
          <div className={styles.statusBanner} role="alert">
            {status}
            <button onClick={() => setStatus('')} className={styles.closeBanner}>×</button>
          </div>
        )}

        {/* Tabs */}
        <div className={styles.tabs}>
          {(['characters', 'weapons', 'artifacts'] as Tab[]).map((t) => (
            <button
              key={t}
              id={`admin-tab-${t}`}
              className={`${styles.tabBtn} ${tab === t ? styles.activeTab : ''}`}
              onClick={() => setTab(t)}
            >
              {t === 'characters' ? 'Personagens' : t === 'weapons' ? 'Armas' : 'Artefatos'}
              <span className={styles.tabCount}>
                {t === 'characters' ? characters.length : t === 'weapons' ? weapons.length : artifacts.length}
              </span>
            </button>
          ))}
        </div>

        {/* ——— CHARACTERS TAB ——— */}
        {tab === 'characters' && (
          <div>
            <div className={styles.tabActions}>
              <button
                id="admin-add-character-btn"
                className="btn btn-primary"
                onClick={() => setShowForm(!showForm)}
              >
                {showForm ? '✕ Cancelar' : '+ Adicionar Personagem'}
              </button>
              <button id="admin-refresh-btn" className="btn btn-ghost" onClick={fetchData} disabled={loading}>
                {loading ? '…' : '↻ Atualizar'}
              </button>
            </div>

            {/* Add character form */}
            {showForm && (
              <form onSubmit={handleCharSubmit} className={styles.form + ' glass-card'}>
                <h2 className={styles.formTitle}>Novo Personagem / New Character</h2>
                <div className={styles.formGrid}>
                  {[
                    { key: 'slug', label: 'Slug (ex: hu-tao)', required: true },
                    { key: 'name', label: 'Nome EN / Name', required: true },
                    { key: 'namePt', label: 'Nome PT', required: false },
                    { key: 'thumbnail', label: 'Thumbnail URL', required: false },
                    { key: 'splashArt', label: 'Splash Art URL', required: false },
                    { key: 'region', label: 'Região / Region', required: false },
                    { key: 'constellation', label: 'Constelação / Constellation', required: false },
                    { key: 'baseHp', label: 'HP Base', required: false },
                    { key: 'baseAtk', label: 'ATK Base', required: false },
                    { key: 'baseDef', label: 'DEF Base', required: false },
                    { key: 'ascensionStat', label: 'Stat de Ascensão', required: false },
                  ].map(({ key, label, required }) => (
                    <div key={key} className={styles.field}>
                      <label className={styles.label} htmlFor={`char-${key}`}>{label}</label>
                      <input
                        id={`char-${key}`}
                        className={styles.input}
                        value={(charForm as Record<string, string>)[key]}
                        onChange={(e) => setCharForm((f) => ({ ...f, [key]: e.target.value }))}
                        required={required}
                      />
                    </div>
                  ))}

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="char-element">Elemento / Element</label>
                    <select id="char-element" className={styles.input} value={charForm.element}
                      onChange={(e) => setCharForm((f) => ({ ...f, element: e.target.value }))}>
                      {ELEMENTS.map((el) => <option key={el}>{el}</option>)}
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="char-weapon">Tipo de Arma / Weapon Type</label>
                    <select id="char-weapon" className={styles.input} value={charForm.weaponType}
                      onChange={(e) => setCharForm((f) => ({ ...f, weaponType: e.target.value }))}>
                      {WEAPON_TYPES.map((wt) => <option key={wt}>{wt}</option>)}
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="char-rarity">Raridade / Rarity</label>
                    <select id="char-rarity" className={styles.input} value={charForm.rarity}
                      onChange={(e) => setCharForm((f) => ({ ...f, rarity: e.target.value }))}>
                      <option value="5">5★</option>
                      <option value="4">4★</option>
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="char-tier">Tier</label>
                    <select id="char-tier" className={styles.input} value={charForm.tier}
                      onChange={(e) => setCharForm((f) => ({ ...f, tier: e.target.value }))}>
                      {TIERS.map((t) => <option key={t} value={t}>{t || '— sem tier —'}</option>)}
                    </select>
                  </div>

                  <div className={styles.field + ' ' + styles.fieldFull}>
                    <label className={styles.label} htmlFor="char-desc-pt">Descrição PT</label>
                    <textarea id="char-desc-pt" className={styles.textarea}
                      value={charForm.descriptionPt}
                      onChange={(e) => setCharForm((f) => ({ ...f, descriptionPt: e.target.value }))} />
                  </div>

                  <div className={styles.field + ' ' + styles.fieldFull}>
                    <label className={styles.label} htmlFor="char-desc-en">Description EN</label>
                    <textarea id="char-desc-en" className={styles.textarea}
                      value={charForm.description}
                      onChange={(e) => setCharForm((f) => ({ ...f, description: e.target.value }))} />
                  </div>
                </div>

                <div className={styles.formActions}>
                  <button id="admin-save-character-btn" type="submit" className="btn btn-primary">
                    Salvar / Save
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
                    Cancelar / Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Characters table */}
            {loading ? (
              <p className={styles.loading}>Carregando… / Loading…</p>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Thumb</th>
                      <th>Nome / Name</th>
                      <th>Elemento / Element</th>
                      <th>Arma / Weapon</th>
                      <th>Raridade</th>
                      <th>Tier</th>
                      <th>Ações / Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {characters.map((c) => (
                      <tr key={c.slug}>
                        <td>
                          {c.thumbnail
                            ? <img src={c.thumbnail} alt={c.name} className={styles.thumb} />
                            : <div className={styles.thumbPlaceholder}>?</div>
                          }
                        </td>
                        <td>
                          <strong className={styles.charName}>{c.name}</strong>
                          {c.namePt && <span className={styles.charNamePt}>{c.namePt}</span>}
                          <span className={styles.charSlug}>{c.slug}</span>
                        </td>
                        <td><span className={`el-${c.element.toLowerCase()}`}>{c.element}</span></td>
                        <td>{c.weaponType}</td>
                        <td>{c.rarity}★</td>
                        <td>
                          <select
                            className={styles.tierSelect}
                            value={c.tier ?? ''}
                            onChange={(e) => updateTier(c.slug, e.target.value)}
                            aria-label={`Tier de ${c.name}`}
                          >
                            {TIERS.map((t) => <option key={t} value={t}>{t || '—'}</option>)}
                          </select>
                        </td>
                        <td className={styles.actions}>
                          <a href={`/characters/${c.slug}`} target="_blank" className="btn btn-ghost"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                            Ver
                          </a>
                          <button
                            id={`admin-delete-${c.slug}`}
                            className={styles.deleteBtn}
                            onClick={() => deleteCharacter(c.slug)}
                          >
                            Deletar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {characters.length === 0 && (
                  <p className={styles.empty}>Nenhum personagem cadastrado. / No characters yet.</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* ——— WEAPONS TAB ——— */}
        {tab === 'weapons' && (
          <div>
            <p className={styles.comingSoon}>
              📝 Adicione armas via API diretamente ou use um seed script.
              <br />
              <code className={styles.code}>POST /api/weapons</code> com header{' '}
              <code className={styles.code}>x-admin-secret</code>.
            </p>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr><th>Nome / Name</th><th>Tipo / Type</th><th>Raridade</th></tr>
                </thead>
                <tbody>
                  {weapons.map((w) => (
                    <tr key={w.slug}>
                      <td>{w.name}</td>
                      <td>{w.type}</td>
                      <td>{w.rarity}★</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {weapons.length === 0 && <p className={styles.empty}>Nenhuma arma cadastrada. / No weapons yet.</p>}
            </div>
          </div>
        )}

        {/* ——— ARTIFACTS TAB ——— */}
        {tab === 'artifacts' && (
          <div>
            <p className={styles.comingSoon}>
              📝 Adicione artefatos via API diretamente ou use um seed script.
              <br />
              <code className={styles.code}>POST /api/artifacts</code> com header{' '}
              <code className={styles.code}>x-admin-secret</code>.
            </p>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr><th>Nome / Name</th><th>Slug</th></tr>
                </thead>
                <tbody>
                  {artifacts.map((a) => (
                    <tr key={a.slug}>
                      <td>{a.name}</td>
                      <td className={styles.charSlug}>{a.slug}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {artifacts.length === 0 && <p className={styles.empty}>Nenhum artefato cadastrado. / No artifacts yet.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

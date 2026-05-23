'use client'

import { useState } from 'react'
import { useConsent, CONSENT_KEY } from '@/lib/ConsentContext'
import { useLanguage } from '@/lib/LanguageContext'
import { STORAGE_KEY as CHANGELOG_KEY } from '@/lib/changelog'
import { XIcon } from '@/components/Icons/Icons'
import styles from './PrivacyModal.module.css'

const ALL_KEYS = ['genshin-lang', 'genshin-utc', CHANGELOG_KEY, CONSENT_KEY]

const T = {
  title:        { pt: 'Configurações de Privacidade', en: 'Privacy Settings'      },
  essential:    { pt: 'Dados essenciais',              en: 'Essential data'        },
  essentialDesc:{ pt: 'Sempre ativos — necessários para o funcionamento do site.',
                  en: 'Always active — required for the site to function.'          },
  analytics:    { pt: 'Analytics',                     en: 'Analytics'             },
  analyticsDesc:{ pt: 'Vercel Analytics: métricas anonimizadas de visitas e performance de páginas. Nenhum dado pessoal é coletado.',
                  en: 'Vercel Analytics: anonymized page visit and performance metrics. No personal data is collected.' },
  alwaysOn:     { pt: 'Sempre ativo',                  en: 'Always on'             },
  dangerTitle:  { pt: 'Zona de exclusão',              en: 'Data deletion'         },
  dangerDesc:   { pt: 'Remove todos os dados armazenados localmente (idioma, fuso, histórico de atualizações e preferências de privacidade). A página será recarregada.',
                  en: 'Removes all locally stored data (language, timezone, update history and privacy preferences). The page will reload.' },
  deleteBtn:    { pt: 'Excluir tudo',                  en: 'Delete all'            },
  confirmLabel: { pt: 'Tem certeza?',                  en: 'Are you sure?'         },
  confirmYes:   { pt: 'Sim, excluir',                  en: 'Yes, delete'           },
  confirmNo:    { pt: 'Cancelar',                      en: 'Cancel'                },
  deletedMsg:   { pt: 'Dados excluídos. Recarregando…', en: 'Data deleted. Reloading…' },
  cancel:       { pt: 'Cancelar',                      en: 'Cancel'                },
  save:         { pt: 'Salvar',                        en: 'Save'                  },
}

interface Props { onClose: () => void }

export default function PrivacyModal({ onClose }: Props) {
  const { consent, acceptAll, acceptNecessary, resetConsent } = useConsent()
  const { lang } = useLanguage()
  const [analyticsOn, setAnalyticsOn] = useState(consent.analytics)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleted, setDeleted] = useState(false)
  const [out, setOut] = useState(false)

  const g = (m: { pt: string; en: string }) => lang === 'pt' ? m.pt : m.en

  function close() {
    setOut(true)
    setTimeout(onClose, 230)
  }

  function save() {
    if (analyticsOn) acceptAll()
    else acceptNecessary()
    close()
  }

  function handleDelete() {
    setDeleted(true)
    try { ALL_KEYS.forEach(k => localStorage.removeItem(k)) } catch {}
    resetConsent()
    setTimeout(() => window.location.reload(), 1400)
  }

  return (
    <>
      <div
        className={`${styles.backdrop} ${out ? styles.fadeOut : styles.fadeIn}`}
        onClick={close}
        aria-hidden="true"
      />
      <div className={styles.wrap}>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
          className={`${styles.panel} ${out ? styles.slideOut : styles.slideIn}`}
        >

          {/* Header */}
          <div className={styles.header}>
            <div className={styles.headerLeft}>
              <span className={styles.headerIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                     strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </span>
              <h2 id="privacy-modal-title" className={styles.headerTitle}>{g(T.title)}</h2>
            </div>
            <button className={styles.closeBtn} onClick={close} aria-label="Fechar">
              <XIcon size={15} />
            </button>
          </div>

          {/* Body */}
          <div className={styles.body}>

            {/* Essential data */}
            <div className={styles.section}>
              <p className={styles.sectionTitle}>{g(T.essential)}</p>
              <div className={styles.row}>
                <div className={styles.rowInfo}>
                  <span className={styles.rowLabel}>{g(T.essential)}</span>
                  <span className={styles.rowDesc}>{g(T.essentialDesc)}</span>
                  <span className={styles.rowDesc} style={{ marginTop: 4 }}>
                    {lang === 'pt'
                      ? 'Idioma · Fuso horário · Histórico de atualizações'
                      : 'Language · Timezone · Update history'}
                  </span>
                </div>
                <span className={styles.alwaysOn}>{g(T.alwaysOn)}</span>
              </div>
            </div>

            {/* Analytics */}
            <div className={styles.section}>
              <p className={styles.sectionTitle}>{g(T.analytics)}</p>
              <div className={styles.row}>
                <div className={styles.rowInfo}>
                  <span className={styles.rowLabel}>{g(T.analytics)}</span>
                  <span className={styles.rowDesc}>{g(T.analyticsDesc)}</span>
                </div>
                <button
                  role="switch"
                  aria-checked={analyticsOn}
                  aria-label={g(T.analytics)}
                  className={`${styles.toggleBtn} ${analyticsOn ? styles.toggleOn : ''}`}
                  onClick={() => setAnalyticsOn(v => !v)}
                />
              </div>
            </div>

            {/* Danger zone */}
            <div className={styles.danger}>
              <p className={styles.dangerTitle}>{g(T.dangerTitle)}</p>
              {deleted ? (
                <p className={styles.deletedMsg}>{g(T.deletedMsg)}</p>
              ) : confirmDelete ? (
                <div className={styles.confirmRow}>
                  <span className={styles.confirmLabel}>{g(T.confirmLabel)}</span>
                  <button className={styles.btnCancelDelete} onClick={() => setConfirmDelete(false)}>
                    {g(T.confirmNo)}
                  </button>
                  <button className={styles.btnConfirm} onClick={handleDelete}>
                    {g(T.confirmYes)}
                  </button>
                </div>
              ) : (
                <div className={styles.deleteRow}>
                  <p className={styles.deleteDesc}>{g(T.dangerDesc)}</p>
                  <button className={styles.btnDelete} onClick={() => setConfirmDelete(true)}>
                    {g(T.deleteBtn)}
                  </button>
                </div>
              )}
            </div>

          </div>

          {/* Footer */}
          <div className={styles.footer}>
            <button className={styles.btnCancel} onClick={close}>{g(T.cancel)}</button>
            <button className={styles.btnSave}   onClick={save}>{g(T.save)}</button>
          </div>

        </div>
      </div>
    </>
  )
}

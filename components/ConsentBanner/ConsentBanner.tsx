'use client'

import { useState, useEffect } from 'react'
import { useConsent } from '@/lib/ConsentContext'
import { useLanguage } from '@/lib/LanguageContext'
import styles from './ConsentBanner.module.css'

const T = {
  title:      { pt: 'Privacidade & Dados',    en: 'Privacy & Data'     },
  desc:       {
    pt: 'Usamos armazenamento local apenas para funcionalidades essenciais (idioma, fuso horário, histórico de atualizações). Nenhum cookie de rastreamento ou dado enviado a terceiros.',
    en: 'We use local storage only for essential features (language, timezone, update history). No tracking cookies or data sent to third parties.',
  },
  details:    { pt: 'Ver detalhes',            en: 'View details'       },
  hideDetails:{ pt: 'Ocultar detalhes',        en: 'Hide details'       },
  accept:     { pt: 'Aceitar tudo',            en: 'Accept all'         },
  essential:  { pt: 'Somente essenciais',      en: 'Essential only'     },
  colData:    { pt: 'Dado',                    en: 'Data'               },
  colPurpose: { pt: 'Finalidade',              en: 'Purpose'            },
  colBasis:   { pt: 'Base legal',              en: 'Legal basis'        },
  rows: [
    {
      key:   { pt: 'Idioma',       en: 'Language'  },
      desc:  { pt: 'Preferência de idioma da interface',         en: 'UI language preference'          },
      basis: { pt: 'Interesse legítimo', en: 'Legitimate interest' },
      type:  'legit' as const,
    },
    {
      key:   { pt: 'Fuso horário', en: 'Timezone'  },
      desc:  { pt: 'Fuso do servidor Genshin selecionado',       en: 'Selected Genshin server timezone' },
      basis: { pt: 'Interesse legítimo', en: 'Legitimate interest' },
      type:  'legit' as const,
    },
    {
      key:   { pt: 'Changelog',    en: 'Changelog' },
      desc:  { pt: 'Última versão de atualização visualizada',   en: 'Last update version viewed'      },
      basis: { pt: 'Interesse legítimo', en: 'Legitimate interest' },
      type:  'legit' as const,
    },
    {
      key:   { pt: 'Analytics',    en: 'Analytics' },
      desc:  { pt: 'Métricas de uso do site (nenhuma ativa)',    en: 'Site usage metrics (none active)' },
      basis: { pt: 'Consentimento', en: 'Consent' },
      type:  'consent' as const,
    },
  ],
}

export default function ConsentBanner() {
  const { consent, acceptAll, acceptNecessary } = useConsent()
  const { lang } = useLanguage()
  const [visible, setVisible]     = useState(false)
  const [leaving, setLeaving]     = useState(false)
  const [details, setDetails]     = useState(false)

  useEffect(() => {
    if (consent.decided) return
    const id = setTimeout(() => setVisible(true), 900)
    return () => clearTimeout(id)
  }, [consent.decided])

  function dismiss(fn: () => void) {
    setLeaving(true)
    fn()
    setTimeout(() => setVisible(false), 300)
  }

  const g = (m: { pt: string; en: string }) => lang === 'pt' ? m.pt : m.en

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={g(T.title)}
      className={`${styles.banner} ${leaving ? styles.leave : styles.enter}`}
    >
      <div className={styles.inner}>

        {/* Top row: icon + text + actions */}
        <div className={styles.topRow}>
          <div className={styles.left}>
            <div className={styles.iconWrap} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                   strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <div className={styles.textBlock}>
              <p className={styles.title}>{g(T.title)}</p>
              <p className={styles.desc}>{g(T.desc)}</p>
              <button
                className={styles.detailsToggle}
                onClick={() => setDetails(d => !d)}
                aria-expanded={details}
              >
                {details ? g(T.hideDetails) : g(T.details)}
                <span className={`${styles.chevron} ${details ? styles.chevronUp : ''}`} aria-hidden="true">›</span>
              </button>
            </div>
          </div>

          <div className={styles.actions}>
            <button className={styles.btnSecondary} onClick={() => dismiss(acceptNecessary)}>
              {g(T.essential)}
            </button>
            <button className={styles.btnPrimary} onClick={() => dismiss(acceptAll)}>
              {g(T.accept)}
            </button>
          </div>
        </div>

        {/* Expandable details */}
        {details && (
          <div className={styles.details}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{g(T.colData)}</th>
                  <th>{g(T.colPurpose)}</th>
                  <th className={styles.basisCol}>{g(T.colBasis)}</th>
                </tr>
              </thead>
              <tbody>
                {T.rows.map((row, i) => (
                  <tr key={i}>
                    <td className={styles.keyCell}>{g(row.key)}</td>
                    <td>{g(row.desc)}</td>
                    <td className={styles.basisCol}>
                      <span className={`${styles.badge} ${row.type === 'consent' ? styles.badgeConsent : styles.badgeLegit}`}>
                        {g(row.basis)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  )
}

'use client'

import { useSettings, UTC_SERVERS } from '@/lib/SettingsContext'
import { useLanguage, LANGUAGES } from '@/lib/LanguageContext'
import { getGenshinDayGroup, GROUP_DAYS_PT, GROUP_DAYS_EN, GROUP_DAYS_JA, GROUP_DAYS_ZH } from '@/lib/genshinDay'
import { UI } from '@/lib/uiStrings'
import styles from './settings.module.css'

export default function SettingsClient() {
  const { utcOffset, setUtcOffset } = useSettings()
  const { lang, setLang, t } = useLanguage()

  const dayGroup = getGenshinDayGroup(utcOffset)
  const todayLabel = dayGroup === 'all'
    ? t(UI.settings_sunday_all)
    : lang === 'pt' ? GROUP_DAYS_PT[dayGroup]
    : lang === 'ja' ? GROUP_DAYS_JA[dayGroup]
    : lang === 'zh' ? GROUP_DAYS_ZH[dayGroup]
    : GROUP_DAYS_EN[dayGroup]

  return (
    <div className={styles.page}>

      {/* ── Language ── */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t(UI.settings_lang)}</h2>
        <p className={styles.sectionDesc}>{t(UI.settings_lang_desc)}</p>

        <div className={styles.serverCards}>
          {LANGUAGES.map(l => {
            const isActive = l.code === lang
            return (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`${styles.serverCard} ${isActive ? styles.serverCardActive : ''}`}
                aria-pressed={isActive}
              >
                <span className={styles.serverName}>
                  {l.labelNative}
                  <span className={styles.langSub}>{l.labelEn}</span>
                </span>
                {isActive && <span className={styles.serverCheck} aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      </section>

      {/* ── Server / UTC ── */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t(UI.settings_server)}</h2>
        <p className={styles.sectionDesc}>{t(UI.settings_server_desc)}</p>

        <div className={styles.serverCards}>
          {UTC_SERVERS.map(srv => {
            const isActive = srv.offset === utcOffset
            return (
              <button
                key={srv.offset}
                onClick={() => setUtcOffset(srv.offset)}
                className={`${styles.serverCard} ${isActive ? styles.serverCardActive : ''}`}
                aria-pressed={isActive}
              >
                <span className={styles.serverName}>{t(srv.label)}</span>
                {isActive && <span className={styles.serverCheck} aria-hidden="true" />}
              </button>
            )
          })}
        </div>

        <div className={styles.todayPreview}>
          <span className={styles.todayPreviewLabel}>{t(UI.settings_ingame_today)}</span>
          <span className={styles.todayPreviewValue}>{todayLabel}</span>
        </div>
      </section>

    </div>
  )
}

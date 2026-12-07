'use client'

import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import { KofiIcon, GithubIcon } from '@/components/Icons/Icons'
import styles from './about.module.css'

const TECH_STACK: { name: string; label: LangMap }[] = [
  { name: 'Next.js 16',    label: UI.tech_react_framework },
  { name: 'TypeScript',    label: UI.tech_static_typing   },
  { name: 'MongoDB Atlas', label: UI.tech_database        },
  { name: 'Mongoose',      label: UI.tech_mongodb_odm     },
  { name: 'GitHub Pages',        label: UI.tech_hosting         },
  { name: 'CSS Modules',   label: UI.tech_styling         },
]

const AUTHORS = [
  {
    handle: 'GatesInDev',
    initials: 'G',
    github: 'https://github.com/GatesInDev',
    role: { pt: 'Desenvolvimento & Design', en: 'Development & Design' },
  },
  {
    handle: 'Stouwlnia',
    initials: 'S',
    github: null,
    role: { pt: 'Conteúdo & Revisão', en: 'Content & Review' },
  },
]

export default function AboutClient() {
  const { t, lang } = useLanguage()

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <span className={styles.eyebrow}>{t(UI.about_project)}</span>
          <h1 className={styles.title}>{t(UI.about_title)}</h1>
        </div>
      </div>

      <div className="container section">
        <div className={`${styles.content} selectable`}>

          <section className={styles.card + ' glass-card'} aria-labelledby="origin-title">
            <div className={styles.cardHeader}>
              <span className={styles.sectionNum}>01</span>
              <h2 id="origin-title" className={styles.cardTitle}>{t(UI.about_origin)}</h2>
            </div>
            <div className="divider-gold" />
            <p className={styles.text}>{t(UI.about_origin_text)}</p>
          </section>

          <section className={styles.card + ' glass-card'} aria-labelledby="remake-title">
            <div className={styles.cardHeader}>
              <span className={styles.sectionNum}>02</span>
              <h2 id="remake-title" className={styles.cardTitle}>{t(UI.about_remake)}</h2>
            </div>
            <div className="divider-gold" />
            <p className={styles.text}>{t(UI.about_remake_text)}</p>
          </section>

          <section className={styles.card + ' glass-card'} aria-labelledby="tech-title">
            <div className={styles.cardHeader}>
              <span className={styles.sectionNum}>03</span>
              <h2 id="tech-title" className={styles.cardTitle}>Tech Stack</h2>
            </div>
            <div className="divider-gold" />
            <div className={styles.techGrid}>
              {TECH_STACK.map((tech) => (
                <div key={tech.name} className={styles.techItem}>
                  <span className={styles.techName}>{tech.name}</span>
                  <span className={styles.techDesc}>{t(tech.label)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.card + ' glass-card'} aria-labelledby="authors-title">
            <div className={styles.cardHeader}>
              <span className={styles.sectionNum}>04</span>
              <h2 id="authors-title" className={styles.cardTitle}>
                {t({ en: 'Authors', pt: 'Autores', ja: '制作者', zh: '作者' })}
              </h2>
            </div>
            <div className="divider-gold" />
            <div className={styles.authorGrid}>
              {AUTHORS.map((a) => (
                <div key={a.handle} className={styles.authorCard}>
                  <div className={styles.authorAvatar}>{a.initials}</div>
                  <div className={styles.authorInfo}>
                    <span className={styles.authorHandle}>{a.handle}</span>
                    <span className={styles.authorRole}>{lang === 'pt' ? a.role.pt : a.role.en}</span>
                  </div>
                  {a.github && (
                    <a
                      href={a.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.authorGithub}
                      aria-label={`GitHub de ${a.handle}`}
                    >
                      <GithubIcon size={18} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className={styles.card + ' ' + styles.kofiCard + ' glass-card'} aria-labelledby="support-title">
            <div className={styles.cardHeader}>
              <span className={styles.sectionNum}>05</span>
              <h2 id="support-title" className={styles.cardTitle}>{t(UI.about_support)}</h2>
            </div>
            <div className="divider-gold" />
            <p className={styles.text}>{t(UI.about_support_text)}</p>
            <a
              href="https://ko-fi.com/gatesindev"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.kofiBtn}
            >
              <KofiIcon size={18} />
              {t(UI.about_kofi_btn)}
            </a>
          </section>

          <section className={styles.disclaimer} aria-labelledby="disclaimer-title">
            <h2 id="disclaimer-title" className={styles.cardTitle} style={{ marginBottom: 'var(--space-3)' }}>
              {t(UI.about_legal)}
            </h2>
            <p className={styles.disclaimerText}>{t(UI.about_legal_text)}</p>
          </section>

        </div>
      </div>
    </div>
  )
}

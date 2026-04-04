import type { Metadata } from 'next'
import Link from 'next/link'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import CharacterCard from '@/components/CharacterCard/CharacterCard'
import styles from './home.module.css'

export const metadata: Metadata = {
  title: 'Genshin Guide — Guia Completo de Genshin Impact',
}

const CATEGORIES = [
  {
    href: '/characters',
    icon: '⚔️',
    en: 'Characters',
    pt: 'Personagens',
    color: 'rgba(200,170,90,0.18)',
  },
  {
    href: '/weapons',
    icon: '🗡️',
    en: 'Weapons',
    pt: 'Armas',
    color: 'rgba(49,162,244,0.15)',
  },
  {
    href: '/artifacts',
    icon: '💎',
    en: 'Artifacts',
    pt: 'Artefatos',
    color: 'rgba(161,118,209,0.15)',
  },
  {
    href: '/tier-list',
    icon: '📊',
    en: 'Tier List',
    pt: 'Tier List',
    color: 'rgba(94,196,154,0.15)',
  },
]

async function getRecentCharacters() {
  try {
    await connectDB()
    const characters = await Character.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .select('slug name namePt element weaponType rarity thumbnail')
      .lean()
    return characters
  } catch {
    return []
  }
}

export default async function HomePage() {
  const characters = await getRecentCharacters()

  return (
    <>
      {/* ——— HERO ——— */}
      <section className={styles.hero} id="home" aria-labelledby="hero-title">
        <div className={styles.heroBg} aria-hidden="true" />
        <div className={styles.orb + ' ' + styles.orb1} aria-hidden="true" />
        <div className={styles.orb + ' ' + styles.orb2} aria-hidden="true" />
        <div className={styles.orb + ' ' + styles.orb3} aria-hidden="true" />

        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>Fan Guide · Guia de Fã</span>
          <h1 id="hero-title" className={styles.heroTitle}>
            Genshin Guide
          </h1>
          <p className={styles.heroSub}>
            Seu guia completo para Teyvat — personagens, builds, armas e artefatos.
          </p>
          <p className={styles.heroSubEn}>
            Your complete guide to Teyvat — characters, builds, weapons and artifacts.
          </p>

          <div className={styles.heroCta}>
            <Link href="/characters" id="hero-cta-characters" className="btn btn-primary">
              ⚔️&nbsp; Ver Personagens
            </Link>
            <Link href="/tier-list" id="hero-cta-tierlist" className="btn btn-ghost">
              📊&nbsp; Tier List
            </Link>
          </div>
        </div>

        <div className={styles.scrollHint} aria-hidden="true">Scroll</div>
      </section>

      {/* ——— CATEGORIES ——— */}
      <section className={styles.categories} aria-labelledby="categories-title">
        <div className="container">
          <div className="section-title">
            <h2 id="categories-title" className="text-gold-gradient">Explore Teyvat</h2>
            <div className="divider-gold" />
            <p>Tudo o que você precisa para dominar o mundo de Genshin Impact.</p>
          </div>

          <div className={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                id={`category-${cat.en.toLowerCase()}`}
                className={styles.categoryCard}
                style={{ '--el-color': cat.color } as React.CSSProperties}
              >
                <span className={styles.categoryIcon} aria-hidden="true">{cat.icon}</span>
                <span className={styles.categoryName}>{cat.en}</span>
                <span className={styles.categoryNamePt}>{cat.pt}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ——— CHARACTER PREVIEW ——— */}
      {characters.length > 0 && (
        <section className={styles.preview} aria-labelledby="preview-title">
          <div className="container">
            <div className={styles.previewHeader}>
              <div>
                <h2 id="preview-title" style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
                  Personagens / <span className="text-gold">Characters</span>
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  Builds recomendadas e guias detalhados.
                </p>
              </div>
              <Link href="/characters" id="preview-see-all" className="btn btn-ghost">
                Ver todos →
              </Link>
            </div>

            <div className={styles.previewGrid}>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {characters.map((c: any) => (
                <CharacterCard key={c.slug} character={c} lang="pt" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ——— ABOUT ——— */}
      <section className={styles.aboutBanner} aria-labelledby="about-title">
        <div className="container">
          <div className={styles.aboutCard}>
            <h2 id="about-title" className="text-gold-gradient">Sobre o Projeto</h2>
            <div className="divider-gold" />
            <p>
              O Genshin Guide nasceu como um projeto de aprendizado criado por{' '}
              <strong>InterGatesRx</strong> e <strong>Stouwlnia</strong>. Agora, revisado e
              refeito do zero, é um guia completo para ajudar jogadores de todos os níveis.
            </p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Genshin Guide was born as a learning project and has been rebuilt from scratch as a
              comprehensive guide for players of all levels.
            </p>
            <Link href="/about" id="about-learn-more" className="btn btn-ghost" style={{ marginTop: '1rem' }}>
              Saber mais / Learn more →
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

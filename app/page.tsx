import type { Metadata } from 'next'
import Link from 'next/link'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import CharacterCard from '@/components/CharacterCard/CharacterCard'
import {
  CharacterIcon, WeaponIcon, ArtifactIcon,
  TierListIcon, AboutIcon, ArrowRightIcon,
} from '@/components/Icons/Icons'
import styles from './home.module.css'

export const metadata: Metadata = {
  title: 'Genshin Guide — Guia Completo de Genshin Impact',
  description: 'Guia completo de Genshin Impact: personagens, builds, armas e artefatos. Complete Genshin Impact guide.',
}

const CATEGORIES = [
  { href: '/characters', Icon: CharacterIcon, en: 'Characters', pt: 'Personagens' },
  { href: '/weapons',    Icon: WeaponIcon,    en: 'Weapons',    pt: 'Armas' },
  { href: '/artifacts',  Icon: ArtifactIcon,  en: 'Artifacts',  pt: 'Artefatos' },
  { href: '/tier-list',  Icon: TierListIcon,  en: 'Tier List',  pt: 'Tier List' },
  { href: '/about',      Icon: AboutIcon,     en: 'About',      pt: 'Sobre' },
]

async function getRecentCharacters() {
  try {
    await connectDB()
    return await Character.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .select('slug name namePt element weaponType rarity thumbnail')
      .lean()
  } catch {
    return []
  }
}

export default async function HomePage() {
  const rawCharacters = await getRecentCharacters()
  const characters = JSON.parse(JSON.stringify(rawCharacters))

  return (
    <>
      {/* ——— HERO ——— */}
      <section className={styles.hero} id="home" aria-labelledby="hero-title">
        <div className={styles.heroBg} aria-hidden="true" />

        <div className={'container'}>
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>Fan Guide · Guia de Fã</span>
            <h1 id="hero-title" className={styles.heroTitle}>
              Genshin<br /><span>Guide</span>
            </h1>
            <p className={styles.heroSub}>
              Seu guia completo para Teyvat — personagens, builds, armas e artefatos.
            </p>
            <p className={styles.heroSubEn}>
              Your complete guide to Teyvat — characters, builds, weapons and artifacts.
            </p>
            <div className={styles.heroCta}>
              <Link href="/characters" id="hero-cta-characters" className="btn btn-primary">
                <CharacterIcon size={16} />
                Personagens
              </Link>
              <Link href="/tier-list" id="hero-cta-tierlist" className="btn btn-ghost">
                <TierListIcon size={16} />
                Tier List
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ——— CATEGORIES ——— */}
      <section className={styles.categories} aria-labelledby="categories-title">
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <h2 id="categories-title" className={styles.sectionTitle}>Explorar</h2>
              <p className={styles.sectionSub}>Tudo sobre Genshin Impact em um só lugar</p>
            </div>
          </div>

          <div className={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                id={`category-${cat.en.toLowerCase().replace(' ', '-')}`}
                className={styles.categoryCard}
              >
                <cat.Icon size={22} />
                <div>
                  <p className={styles.categoryLabelMain}>{cat.pt}</p>
                  <p className={styles.categoryLabel}>{cat.en}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ——— RECENT CHARACTERS ——— */}
      {characters.length > 0 && (
        <section className={styles.preview} aria-labelledby="preview-title">
          <div className="container">
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="preview-title" className={styles.sectionTitle}>Personagens Recentes</h2>
                <p className={styles.sectionSub}>Últimos adicionados ao guia</p>
              </div>
              <Link href="/characters" id="preview-see-all" className="btn btn-ghost">
                Ver todos <ArrowRightIcon size={14} />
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

      {/* ——— ABOUT STRIP ——— */}
      <section className={styles.aboutStrip} aria-labelledby="about-strip-title">
        <div className="container">
          <div className={styles.aboutInner}>
            <div className={styles.aboutText}>
              <h2 id="about-strip-title">Sobre o projeto</h2>
              <p>
                Um guia de fã criado por <strong>InterGatesRx</strong> e <strong>Stouwlnia</strong>.
                Nasceu em 2023 como projeto de aprendizado e foi completamente refeito.
                Não afiliado com HoYoverse.
              </p>
            </div>
            <Link href="/about" id="about-strip-link" className="btn btn-ghost">
              Saber mais <ArrowRightIcon size={14} />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

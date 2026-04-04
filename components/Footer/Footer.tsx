import Link from 'next/link'
import styles from './Footer.module.css'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <h3>Genshin Guide</h3>
          <p>
            Um guia de fã para Genshin Impact — personagens, builds, armas e artefatos.
            <br />
            A fan guide for Genshin Impact — characters, builds, weapons and artifacts.
          </p>
        </div>

        <div className={styles.col}>
          <h4>Guia / Guide</h4>
          <ul>
            <li><Link href="/characters">Personagens / Characters</Link></li>
            <li><Link href="/weapons">Armas / Weapons</Link></li>
            <li><Link href="/artifacts">Artefatos / Artifacts</Link></li>
            <li><Link href="/tier-list">Tier List</Link></li>
          </ul>
        </div>

        <div className={styles.col}>
          <h4>Links</h4>
          <ul>
            <li><Link href="/about">Sobre / About</Link></li>
            <li>
              <a href="https://genshin.hoyoverse.com/en/" target="_blank" rel="noopener noreferrer">
                Site Oficial / Official Site
              </a>
            </li>
            <li>
              <a href="https://github.com/GatesInDev/Genshin-Guide" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <p>© {year} Genshin Guide. Feito com ❤️ por InterGatesRx &amp; Stouwlnia.</p>
        <p className={styles.disclaimer}>
          Genshin Guide não é afiliado à HoYoverse. Genshin Impact™ é marca registrada da HoYoverse Co., Ltd.
        </p>
      </div>
    </footer>
  )
}

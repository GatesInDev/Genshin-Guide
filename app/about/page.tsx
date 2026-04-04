import type { Metadata } from 'next'
import styles from './about.module.css'

export const metadata: Metadata = {
  title: 'Sobre / About',
  description: 'Sobre o Genshin Guide — um projeto de fã feito com carinho por InterGatesRx e Stouwlnia.',
}

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <span className={styles.eyebrow}>O Projeto / The Project</span>
          <h1 className={styles.title}>Sobre / <span className="text-gold">About</span></h1>
        </div>
      </div>

      <div className="container section">
        <div className={styles.content}>
          {/* Origin story */}
          <section className={styles.card + ' glass-card'} aria-labelledby="origin-title">
            <h2 id="origin-title" className={styles.cardTitle}>
              🌟 A Origem / The Origin
            </h2>
            <div className="divider-gold" />
            <p className={styles.text}>
              O Genshin Guide nasceu em 2023 como um projeto de aprendizado criado por{' '}
              <strong className="text-gold">InterGatesRx</strong> e seu amigo{' '}
              <strong className="text-gold">Stouwlnia</strong>. Era um site HTML/CSS simples
              com uma página de personagens Pyro, um mapa interativo e poucos recursos — mas foi
              o ponto de partida de uma jornada de aprendizado real.
            </p>
            <p className={styles.textEn}>
              Genshin Guide was born in 2023 as a learning project created by InterGatesRx and his
              friend Stouwlnia. It was a simple HTML/CSS site with a Pyro characters page, an
              interactive map, and a few features — but it was the starting point of a real
              learning journey.
            </p>
          </section>

          {/* Remake */}
          <section className={styles.card + ' glass-card'} aria-labelledby="remake-title">
            <h2 id="remake-title" className={styles.cardTitle}>
              🔥 O Remake / The Remake
            </h2>
            <div className="divider-gold" />
            <p className={styles.text}>
              Anos depois, o projeto foi completamente refeito do zero usando tecnologias modernas:
              Next.js 16, MongoDB Atlas e Vercel. O objetivo é fornecer um guia completo, bilíngue
              (português e inglês), com personagens, builds, armas, artefatos e tier list.
            </p>
            <p className={styles.textEn}>
              Years later, the project was completely rebuilt from scratch using modern technologies:
              Next.js 16, MongoDB Atlas and Vercel. The goal is to provide a complete bilingual
              (Portuguese and English) guide with characters, builds, weapons, artifacts, and a tier list.
            </p>
          </section>

          {/* Tech stack */}
          <section className={styles.card + ' glass-card'} aria-labelledby="tech-title">
            <h2 id="tech-title" className={styles.cardTitle}>⚙️ Tech Stack</h2>
            <div className="divider-gold" />
            <div className={styles.techGrid}>
              {[
                { name: 'Next.js 16', desc: 'Framework React / React framework' },
                { name: 'TypeScript', desc: 'Tipagem estática / Static typing' },
                { name: 'MongoDB Atlas', desc: 'Banco de dados / Database' },
                { name: 'Mongoose', desc: 'ODM para MongoDB / MongoDB ODM' },
                { name: 'Vercel', desc: 'Hospedagem / Hosting' },
                { name: 'CSS Modules', desc: 'Estilização / Styling' },
              ].map((t) => (
                <div key={t.name} className={styles.techItem}>
                  <span className={styles.techName}>{t.name}</span>
                  <span className={styles.techDesc}>{t.desc}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Disclaimer */}
          <section className={styles.disclaimer} aria-labelledby="disclaimer-title">
            <h2 id="disclaimer-title" className={styles.cardTitle} style={{ marginBottom: 'var(--space-3)' }}>
              ⚠️ Aviso Legal / Legal Notice
            </h2>
            <p className={styles.disclaimerText}>
              Genshin Guide é um projeto de fã não comercial e não é afiliado à HoYoverse Co., Ltd.
              Genshin Impact™ e todos os seus personagens e assets são propriedade da HoYoverse.
              Este site não usa assets proprietários sem permissão — todas as imagens são fornecidas
              via URLs externas pelo administrador do site.
            </p>
            <p className={styles.disclaimerText} style={{ marginTop: 'var(--space-3)' }}>
              Genshin Guide is a non-commercial fan project and is not affiliated with HoYoverse Co., Ltd.
              Genshin Impact™ and all its characters and assets are the property of HoYoverse.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}

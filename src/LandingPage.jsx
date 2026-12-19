import './LandingPage.css'

export default function LandingPage({ onGetStarted }) {
  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <a className="landing-logo" href="#home">
          LingoFlow
        </a>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <button onClick={onGetStarted}>
            Get Started <span>↗</span>
          </button>
        </div>
      </nav>

      <section className="landing-hero" id="home">
        <div className="hero-badge">
          ✦ AI-POWERED LANGUAGE EXPERIENCE
        </div>

        <h1>
          Every language
          <br />
          has a story.
          <br />
          <span>Let's understand them.</span>
        </h1>

        <p>
          Break barriers. Discover new perspectives.
          Connect without limits.
        </p>

        <button
          className="hero-cta"
          onClick={onGetStarted}
        >
          Start Translating <span>→</span>
        </button>

        <div className="hero-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="orbit-core">L</div>
        </div>

        <p className="hero-caption">
          ONE WORLD. MANY LANGUAGES.
        </p>
      </section>

      <section className="landing-features" id="features">
        <div>ϟ &nbsp; Instant Translation</div>
        <div>◎ &nbsp; Multiple Languages</div>
        <div>◷ &nbsp; Translation History</div>
      </section>

      <section className="landing-tagline" id="about">
        One platform. Many languages. Endless possibilities.
      </section>
    </main>
  )
}
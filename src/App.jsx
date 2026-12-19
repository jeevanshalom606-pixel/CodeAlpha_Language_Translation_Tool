import { useState } from 'react'
import Particles from './components/Particles'
import LandingPage from './LandingPage'
import { translateText } from './translator'
import './App.css'

const STORAGE_KEY = 'lingoflow-history'
const PARTICLE_COLORS = ['#ffffff']

const languageCodes = {
  English: 'en',
  French: 'fr',
  Spanish: 'es',
  German: 'de',
  Hindi: 'hi',
  Tamil: 'ta',
  Japanese: 'ja',
}

const speechLanguageCodes = {
  English: 'en-US',
  French: 'fr-FR',
  Spanish: 'es-ES',
  German: 'de-DE',
  Hindi: 'hi-IN',
  Tamil: 'ta-IN',
  Japanese: 'ja-JP',
}

const languages = Object.keys(languageCodes)

function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [isTransitioning, setIsTransitioning] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [sourceLang, setSourceLang] = useState('English')
  const [targetLang, setTargetLang] = useState('French')

  const [inputText, setInputText] = useState('')
  const [outputText, setOutputText] = useState('')

  const [history, setHistory] = useState(loadHistory)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [showFavourites, setShowFavourites] = useState(false)

  const switchPage = (page) => {
    if (isTransitioning || page === currentPage) return

    setIsTransitioning(true)

    setTimeout(() => {
      setCurrentPage(page)
      setIsTransitioning(false)
    }, 300)
  }

  const inputByteLength = new TextEncoder().encode(inputText).length

  const saveHistory = (updatedHistory) => {
    setHistory(updatedHistory)

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory))
    } catch {
      setError('Could not save translation history in this browser.')
    }
  }

  const speakText = (text, language) => {
    if (!text.trim()) return

    if (!('speechSynthesis' in window)) {
      setError('Text-to-speech is not supported in this browser.')
      return
    }

    window.speechSynthesis.cancel()

    const speech = new SpeechSynthesisUtterance(text)
    speech.lang = speechLanguageCodes[language]
    speech.rate = 0.9

    window.speechSynthesis.speak(speech)
  }

  const handleTranslate = async () => {
    if (!inputText.trim() || loading) return

    if (sourceLang === targetLang) {
      setError('Please select two different languages.')
      return
    }

    setLoading(true)
    setError('')
    setOutputText('')

    try {
      const result = await translateText(
        inputText,
        languageCodes[sourceLang],
        languageCodes[targetLang]
      )

      setOutputText(result)

      const entry = {
        id: crypto.randomUUID(),
        sourceText: inputText,
        translatedText: result,
        sourceLang,
        targetLang,
        favourite: false,
        date: new Date().toISOString(),
      }

      saveHistory([entry, ...history])
    } catch (err) {
      setError(err.message || 'Translation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const swapLanguages = () => {
    setSourceLang(targetLang)
    setTargetLang(sourceLang)
    setInputText(outputText)
    setOutputText(inputText)
    setError('')
  }

  const clearText = () => {
    setInputText('')
    setOutputText('')
    setError('')
  }

  const copyText = async (text) => {
    if (!text) return

    try {
      await navigator.clipboard.writeText(text)
      alert('Copied successfully!')
    } catch {
      alert('Could not copy. Please try again.')
    }
  }

  const toggleFavourite = (id) => {
    const updated = history.map((item) =>
      item.id === id
        ? { ...item, favourite: !item.favourite }
        : item
    )

    saveHistory(updated)
  }

  const deleteHistory = (id) => {
    saveHistory(history.filter((item) => item.id !== id))
  }

  const clearHistory = () => {
    if (history.length === 0) return

    if (window.confirm('Delete all translation history?')) {
      saveHistory([])
    }
  }

  const openHistoryItem = (item) => {
    setInputText(item.sourceText)
    setOutputText(item.translatedText)
    setSourceLang(item.sourceLang)
    setTargetLang(item.targetLang)
    setHistoryOpen(false)
    setError('')
  }

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.sourceText.toLowerCase().includes(search.toLowerCase()) ||
      item.translatedText.toLowerCase().includes(search.toLowerCase())

    return matchesSearch && (!showFavourites || item.favourite)
  })

  return (
    <div className="app">
      {/* Keep particles mounted across both pages */}
      <Particles
        particleCount={350}
        speed={0.5}
        particleColors={PARTICLE_COLORS}
        connectionDistance={110}
      />

      <div
        className={`page-view ${isTransitioning ? 'page-exit' : 'page-enter'}`}
      >
        {currentPage === 'home' ? (
          <LandingPage onGetStarted={() => switchPage('translator')} />
        ) : (
          <>
            <nav className="navbar">
              <h2 className="logo">LingoFlow.</h2>

              <div className="nav-actions">
                <button
                  className="history-button"
                  onClick={() => switchPage('home')}
                >
                  ← Home
                </button>

                <span className="nav-label">LANGUAGE TRANSLATOR</span>

                <button
                  className="history-button"
                  onClick={() => setHistoryOpen(true)}
                >
                  ◷ History ({history.length})
                </button>
              </div>
            </nav>

            <main className="hero">
              <p className="tagline">LANGUAGE WITHOUT LIMITS</p>

              <h1>
                Break language
                <br />
                <span>barriers.</span>
              </h1>

              <p className="subtitle">
                Translate naturally. Connect globally.
              </p>

              <section className="translator">
                <div className="language-box">
                  <div className="language-header">
                    <select
                      value={sourceLang}
                      onChange={(e) => setSourceLang(e.target.value)}
                    >
                      {languages.map((language) => (
                        <option key={language} value={language}>
                          {language}
                        </option>
                      ))}
                    </select>

                    <div className="audio-controls">
                      <button onClick={() => speakText(inputText, sourceLang)}>
                        🔊 Listen
                      </button>
                      <button onClick={clearText}>Clear</button>
                    </div>
                  </div>

                  <textarea
                    value={inputText}
                    maxLength={500}
                    onChange={(e) => {
                      const nextText = e.target.value

                      if (new TextEncoder().encode(nextText).length > 500) {
                        setError('Text is too long. Maximum is 500 bytes.')
                        return
                      }

                      setInputText(nextText)
                      setError('')
                    }}
                    placeholder="Enter text to translate..."
                  />

                  <p className="counter">
                    {inputByteLength}/500 bytes
                  </p>
                </div>

                <div className="language-box">
                  <div className="language-header">
                    <select
                      value={targetLang}
                      onChange={(e) => setTargetLang(e.target.value)}
                    >
                      {languages.map((language) => (
                        <option key={language} value={language}>
                          {language}
                        </option>
                      ))}
                    </select>

                    <div className="audio-controls">
                      <button onClick={() => speakText(outputText, targetLang)}>
                        🔊 Listen
                      </button>
                      <button onClick={() => copyText(outputText)}>
                        Copy
                      </button>
                    </div>
                  </div>

                  <textarea
                    value={outputText}
                    readOnly
                    placeholder="Your translation will appear here..."
                  />
                </div>
              </section>

              <button className="swap-button" onClick={swapLanguages}>
                ⇄ Swap languages
              </button>

              <div>
                <button
                  className="translate-button"
                  onClick={handleTranslate}
                  disabled={!inputText.trim() || loading || inputByteLength > 500}
                >
                  {loading ? 'Translating...' : 'Translate →'}
                </button>

                {error && (
                  <p className="error-message">{error}</p>
                )}
              </div>
            </main>

            {historyOpen && (
              <div
                className="history-overlay"
                onClick={() => setHistoryOpen(false)}
              >
                <aside
                  className="history-panel"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="history-heading">
                    <div>
                      <h2>Translation History</h2>
                      <p>{history.length} saved translations</p>
                    </div>

                    <button
                      className="close-history"
                      onClick={() => setHistoryOpen(false)}
                    >
                      ✕
                    </button>
                  </div>

                  <input
                    className="history-search"
                    placeholder="Search translations..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  <button
                    className={`favourite-filter ${showFavourites ? 'active' : ''}`}
                    onClick={() => setShowFavourites(!showFavourites)}
                  >
                    ⭐ {showFavourites ? 'Show all' : 'Favourites only'}
                  </button>

                  <div className="history-list">
                    {filteredHistory.length === 0 ? (
                      <p className="empty-history">
                        {history.length === 0
                          ? 'No translations yet. Start translating!'
                          : 'No matching translations found.'}
                      </p>
                    ) : (
                      filteredHistory.map((item) => (
                        <div className="history-card" key={item.id}>
                          <div className="history-card-top">
                            <span>
                              {item.sourceLang} → {item.targetLang}
                            </span>

                            <div className="history-card-actions">
                              <button
                                title="Favourite"
                                onClick={() => toggleFavourite(item.id)}
                              >
                                {item.favourite ? '⭐' : '☆'}
                              </button>

                              <button
                                title="Delete"
                                onClick={() => deleteHistory(item.id)}
                              >
                                🗑
                              </button>
                            </div>
                          </div>

                          <button
                            className="history-content"
                            onClick={() => openHistoryItem(item)}
                          >
                            <strong>{item.sourceText}</strong>
                            <span>{item.translatedText}</span>
                          </button>

                          <p className="history-date">
                            {new Date(item.date).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <button
                    className="clear-history-button"
                    onClick={clearHistory}
                    disabled={history.length === 0}
                  >
                    Clear all history
                  </button>
                </aside>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default App
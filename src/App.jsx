import { useState, useCallback, useRef, useMemo } from 'react'
import './styles.css'

const EXAMPLE_TEXT = `   Hello   World!

This   text   has   extra    spaces.


It also has    empty lines above.

   And some lines have leading/trailing spaces.

SOME TEXT IS IN ALL CAPS
some text is in all lowercase
some Text has Mixed Case   `

export default function App() {
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const textareaRef = useRef(null)

  const [options, setOptions] = useState({
    trimLines: true,
    removeExtraSpaces: true,
    removeEmptyLines: false,
    removeLineBreaks: false,
    caseTransform: 'none',
  })

  const updateOption = (key, value) =>
    setOptions(prev => ({ ...prev, [key]: value }))

  const cleanText = useCallback((input) => {
    if (!input) return ''
    let result = input

    if (options.trimLines)
      result = result.split('\n').map(l => l.trim()).join('\n')

    if (options.removeExtraSpaces)
      result = result.replace(/[ \t]+/g, ' ')

    if (options.removeEmptyLines)
      result = result.split('\n').filter(l => l.trim() !== '').join('\n')

    if (options.removeLineBreaks)
      result = result.replace(/\n+/g, ' ').trim()

    switch (options.caseTransform) {
      case 'lower': result = result.toLowerCase(); break
      case 'upper': result = result.toUpperCase(); break
      case 'title':
        result = result.replace(/\w\S*/g, t =>
          t.charAt(0).toUpperCase() + t.substr(1).toLowerCase()
        ); break
      case 'sentence':
        result = result.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase()); break
      default: break
    }
    return result
  }, [options])

  const cleanedText = useMemo(() => cleanText(text), [text, cleanText])

  const stats = (str) => ({
    characters: str.length,
    words: str.trim() ? str.trim().split(/\s+/).length : 0,
    lines: str ? str.split('\n').length : 0,
  })

  const inputStats  = useMemo(() => stats(text),        [text])
  const outputStats = useMemo(() => stats(cleanedText), [cleanedText])

  const handleCopy = async () => {
    if (!cleanedText) return
    try {
      await navigator.clipboard.writeText(cleanedText)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch (e) { console.error(e) }
  }

  const clearAll = () => {
    setText('')
    textareaRef.current?.focus()
  }

  const StatBadges = ({ s }) => (
    <div className="stats">
      <span>{s.characters} chars</span>
      <span>{s.words} words</span>
      <span>{s.lines} lines</span>
    </div>
  )

  const CASE_OPTIONS = [
    { value: 'none',     label: 'None' },
    { value: 'lower',    label: 'lowercase' },
    { value: 'upper',    label: 'UPPERCASE' },
    { value: 'title',    label: 'Title Case' },
    { value: 'sentence', label: 'Sentence' },
  ]

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-badge">
          <span className="dot" />
          Text Trimmer
        </div>
        <h1>Clean &amp; Transform Text</h1>
        <p className="subtitle">
          Paste messy text, apply cleaning rules, and copy the result instantly.
        </p>
      </header>

      {/* ── Main Grid ── */}
      <main className="main">

        {/* ── Input ── */}
        <div className="panel input-panel">
          <div className="panel-header">
            <div className="panel-title">
              <div className="panel-label">
                <span className="icon">✏️</span>
                Input
              </div>
              <StatBadges s={inputStats} />
            </div>
            <div className="panel-actions">
              <button
                id="btn-example"
                className="btn-ghost"
                onClick={() => setText(EXAMPLE_TEXT)}
                aria-label="Load example text"
              >
                ⚡ Example
              </button>
              {text && (
                <button
                  id="btn-clear"
                  className="btn-ghost"
                  onClick={clearAll}
                  aria-label="Clear all text"
                >
                  ✕ Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            id="input-textarea"
            ref={textareaRef}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Paste your messy text here…"
            spellCheck={false}
            aria-label="Input text"
          />
        </div>

        {/* ── Options ── */}
        <div className="options-panel">
          <p className="section-title">Cleaning Options</p>
          <div className="options-grid">
            {[
              { key: 'trimLines',        label: 'Trim lines',        desc: 'Remove start/end spaces per line' },
              { key: 'removeExtraSpaces',label: 'Extra spaces',      desc: 'Collapse multiple spaces into one' },
              { key: 'removeEmptyLines', label: 'Empty lines',       desc: 'Delete blank lines from text' },
              { key: 'removeLineBreaks', label: 'Line breaks',       desc: 'Join all lines into one paragraph' },
            ].map(({ key, label, desc }) => (
              <label key={key} className="option-row" htmlFor={`opt-${key}`}>
                <input
                  id={`opt-${key}`}
                  type="checkbox"
                  checked={options[key]}
                  onChange={e => updateOption(key, e.target.checked)}
                />
                <div className="option-content">
                  <span className="option-label">{label}</span>
                  <span className="option-desc">{desc}</span>
                </div>
              </label>
            ))}
          </div>

          <div className="divider" />

          <div className="case-section">
            <span className="setting-label">Case Transform</span>
            <div className="case-options">
              {CASE_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  id={`case-${opt.value}`}
                  className={`case-btn${options.caseTransform === opt.value ? ' active' : ''}`}
                  onClick={() => updateOption('caseTransform', opt.value)}
                  aria-label={`Transform to ${opt.label}`}
                  aria-pressed={options.caseTransform === opt.value}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Output ── */}
        <div className="panel output-panel">
          <div className="panel-header">
            <div className="panel-title">
              <div className="panel-label">
                <span className="icon">✨</span>
                Output
              </div>
              <StatBadges s={outputStats} />
            </div>
            <div className="panel-actions">
              <button
                id="btn-copy"
                className={`btn-primary${copied ? ' copied' : ''}`}
                onClick={handleCopy}
                disabled={!cleanedText}
                aria-label="Copy cleaned text"
              >
                {copied ? '✓ Copied!' : '⎘ Copy'}
              </button>
            </div>
          </div>
          <textarea
            id="output-textarea"
            value={cleanedText}
            readOnly
            placeholder="Cleaned text will appear here…"
            aria-label="Output text"
          />
        </div>

      </main>

      {/* ── Footer ── */}
      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-heart">♥</span>
          <a
            href="https://github.com/selvaganapathycoder"
            target="_blank"
            rel="noopener noreferrer"
            id="footer-link"
          >
            Built by selvaganapathycoder
          </a>
          <span className="footer-sep">·</span>
          <a
            href="https://github.com/selvaganapathycoder/Text-Trimer"
            target="_blank"
            rel="noopener noreferrer"
            id="footer-repo"
          >
            View on GitHub
          </a>
        </div>
      </footer>
    </div>
  )
}

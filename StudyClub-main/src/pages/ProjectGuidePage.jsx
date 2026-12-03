import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  BookOpen,
  Search,
  ExternalLink,
  Layers,
  CheckCircle2,
  Cpu,
  ChevronDown,
  ChevronUp,
  ArrowLeft
} from 'lucide-react'
import {
  PROJECT_METADATA,
  MODULES_BREAKDOWN,
  TECH_STACK_EXPLAINED,
  USER_GUIDES,
  FAQS
} from '../data/projectGuideData'

export default function ProjectGuidePage() {
  const location = useLocation()
  const isStandalone = location.pathname === '/about'
  const [activeTab, setActiveTab] = useState('features') // 'features' | 'howto' | 'tech'
  const [searchQuery, setSearchQuery] = useState('')
  const [openFaqIndex, setOpenFaqIndex] = useState(null)

  const queryLower = (searchQuery || '').toLowerCase().trim()
  const filteredModules = MODULES_BREAKDOWN.filter(m =>
    !queryLower ||
    m.name.toLowerCase().includes(queryLower) ||
    m.shortSummary.toLowerCase().includes(queryLower) ||
    m.features.some(f => f.toLowerCase().includes(queryLower))
  )

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        width: '100%',
        maxWidth: isStandalone ? 1100 : 'none',
        margin: isStandalone ? '0 auto' : '0',
        padding: isStandalone ? '1.75rem 1.5rem 2.5rem' : '0'
      }}
    >
      {isStandalone && (
        <div
          className="card"
          style={{
            padding: '0.75rem 1.1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10
          }}
        >
          <Link to="/login" className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '7px 14px' }}>
            <ArrowLeft size={15} /> Back to Sign In
          </Link>
          <Link to="/login" className="btn btn-primary" style={{ fontSize: '0.85rem', padding: '7px 14px' }}>
            Sign In / Get Started
          </Link>
        </div>
      )}

      {/* Simple Header */}
      <div
        className="card"
        style={{
          padding: '1.5rem 1.75rem',
          background: 'var(--gradient-soft)',
          border: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'var(--gradient-brand)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              flexShrink: 0
            }}
          >
            <BookOpen size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0 }}>
              {PROJECT_METADATA.name} — Project Guide
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', margin: '4px 0 0' }}>
              {PROJECT_METADATA.summary}
            </p>
          </div>
        </div>

        {activeTab === 'features' && (
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input"
              style={{ paddingLeft: 40, height: 42, fontSize: '0.9rem' }}
              placeholder="Search features (e.g. clubs, timer, AI, planner, admin)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}
      </div>

      {/* 3 Simple Tabs */}
      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setActiveTab('features')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '9px 16px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: '0.88rem',
            background: activeTab === 'features' ? 'var(--accent)' : 'transparent',
            color: activeTab === 'features' ? 'white' : 'var(--text-primary)'
          }}
        >
          <Layers size={15} /> All Features ({MODULES_BREAKDOWN.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('howto')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '9px 16px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: '0.88rem',
            background: activeTab === 'howto' ? 'var(--accent)' : 'transparent',
            color: activeTab === 'howto' ? 'white' : 'var(--text-primary)'
          }}
        >
          <CheckCircle2 size={15} /> How to Use
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tech')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '9px 16px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: '0.88rem',
            background: activeTab === 'tech' ? 'var(--accent)' : 'transparent',
            color: activeTab === 'tech' ? 'white' : 'var(--text-primary)'
          }}
        >
          <Cpu size={15} /> Tech & FAQ
        </button>
      </div>

      {/* Tab 1: All Features */}
      {activeTab === 'features' && (
        <div className="guide-features-grid">
          {filteredModules.length === 0 ? (
            <div className="card" style={{ padding: '1.5rem', color: 'var(--text-muted)', gridColumn: '1 / -1' }}>
              No features matched "{searchQuery}".
            </div>
          ) : (
            filteredModules.map((m) => (
              <div
                key={m.id}
                className="card"
                style={{
                  padding: '1.35rem 1.4rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  height: '100%'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 9,
                        background: 'var(--accent-soft)',
                        color: 'var(--accent)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '0.82rem',
                        flexShrink: 0
                      }}
                    >
                      {m.number}
                    </span>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, lineHeight: 1.25 }}>{m.name}</h3>
                  </div>

                  {!isStandalone && (
                    <Link
                      to={m.tryItLink}
                      className="btn btn-secondary"
                      style={{ fontSize: '0.72rem', padding: '5px 9px', flexShrink: 0 }}
                    >
                      {m.tryItLabel} <ExternalLink size={11} />
                    </Link>
                  )}
                </div>

                <p style={{ fontSize: '0.84rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.55, textAlign: 'justify' }}>
                  {m.shortSummary}
                </p>

                <ul style={{ margin: 'auto 0 0', paddingLeft: '1.2rem', display: 'grid', gap: 5, fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'left' }}>
                  {m.features.map((f, idx) => (
                    <li key={idx} style={{ lineHeight: 1.45 }}>{f}</li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: How to Use */}
      {activeTab === 'howto' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {USER_GUIDES.map((guide, idx) => (
            <div key={idx} className="card" style={{ padding: '1.35rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={17} color="var(--accent-2)" /> For {guide.role}s
              </h3>
              <ol style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8, fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
                {guide.steps.map((step, sIdx) => (
                  <li key={sIdx} style={{ lineHeight: 1.5 }}>{step}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Tech & FAQ */}
      {activeTab === 'tech' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            {TECH_STACK_EXPLAINED.map((item, i) => (
              <div key={i} className="card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="badge badge-accent" style={{ width: 'fit-content', fontSize: '0.72rem' }}>{item.tech}</span>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>{item.title}</h4>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  {item.simpleExplanation}
                </p>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '4px 0' }}>Common Questions</h3>
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx
              return (
                <div
                  key={idx}
                  className="card"
                  style={{ padding: '1rem 1.2rem', cursor: 'pointer' }}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0 }}>
                      {faq.question}
                    </h4>
                    {isOpen ? <ChevronUp size={16} color="var(--accent)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
                  </div>
                  {isOpen && (
                    <p style={{ margin: '8px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {faq.answer}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

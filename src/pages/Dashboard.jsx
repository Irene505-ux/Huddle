import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import { Sparkles, Plus, Search, Calendar, Users, ArrowRight, BookOpen } from 'lucide-react'

const SUGGESTED_TOPICS = ['All', 'Chemistry', 'Computer Science', 'Math', 'Biology', 'Languages']

const SAMPLE_HUDDLES = [
  {
    id: 'sample-chemistry',
    title: 'Organic chemistry reactions & mechanisms',
    topic: 'Chemistry',
    description: 'Practice SN1, SN2, E1, and E2 pathways with peer walkthroughs and exam shortcuts.',
    starts_at: '2026-12-12T17:00:00Z',
    capacity: 8,
    memberCount: 4,
    isSample: true,
  },
  {
    id: 'sample-cs',
    title: 'Data structures, recursion & problem solving',
    topic: 'Computer Science',
    description: 'Break down trees, graphs, and time complexity together on live coding prompts.',
    starts_at: '2026-12-12T18:30:00Z',
    capacity: 8,
    memberCount: 5,
    isSample: true,
  },
  {
    id: 'sample-math',
    title: 'Calculus integrals & series problem set',
    topic: 'Math',
    description: 'Work through integration by parts, u-substitution, and convergence tests step by step.',
    starts_at: '2026-12-13T15:00:00Z',
    capacity: 6,
    memberCount: 3,
    isSample: true,
  },
  {
    id: 'sample-biology',
    title: 'Cell respiration, genetics & lab review',
    topic: 'Biology',
    description: 'Quiz each other on metabolic pathways, Punnett squares, and core concepts.',
    starts_at: '2026-12-13T16:30:00Z',
    capacity: 8,
    memberCount: 6,
    isSample: true,
  },
  {
    id: 'sample-languages',
    title: 'Conversational practice & grammar clinic',
    topic: 'Languages',
    description: 'Low-pressure speaking, vocabulary swap, and tense review with fellow learners.',
    starts_at: '2026-12-14T17:00:00Z',
    capacity: 6,
    memberCount: 2,
    isSample: true,
  },
]

export function fmt(isoString) {
  if (!isoString) return 'TBD'
  const date = new Date(isoString)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [huddles, setHuddles] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedTopic, setSelectedTopic] = useState('All')

  useEffect(() => {
    fetchHuddles()
  }, [])

  async function fetchHuddles() {
    setLoading(true)
    const { data, error } = await supabase
      .from('huddles')
      .select('*, members(count)')
      .order('starts_at', { ascending: true })

    if (!error && data) {
      setHuddles(data)
    }
    setLoading(false)
  }

  const realHuddles = huddles.map((h) => ({
    ...h,
    memberCount: h.members?.[0]?.count ?? 1,
    isSample: false,
  }))

  // Add a sample card for any suggested topic that doesn't have a real huddle yet
  const combinedHuddles = [
    ...realHuddles,
    ...SAMPLE_HUDDLES.filter(
      (sample) =>
        !realHuddles.some(
          (real) => real.topic?.toLowerCase() === sample.topic.toLowerCase()
        )
    ),
  ]

  const filteredHuddles = combinedHuddles.filter((h) => {
    const matchesTopic =
      selectedTopic === 'All' ||
      h.topic?.toLowerCase().includes(selectedTopic.toLowerCase())
    const matchesSearch =
      !search.trim() ||
      h.title?.toLowerCase().includes(search.toLowerCase()) ||
      h.topic?.toLowerCase().includes(search.toLowerCase()) ||
      h.description?.toLowerCase().includes(search.toLowerCase())
    return matchesTopic && matchesSearch
  })

  return (
    <div className="dashboard-wrapper">
      {/* Hero Banner */}
      <section className="hero-banner">
        <div>
          <span className="hero-badge">
            <Sparkles size={14} /> Live Peer Study Rooms
          </span>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>
            Find your next study huddle
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '520px' }}>
            Join focused, small-group study sessions with peers or host your own room in seconds.
          </p>
        </div>

        <Link to="/app/new" className="btn-primary">
          <Plus size={18} /> Host a huddle
        </Link>
      </section>

      {/* Filter Pills & Search */}
      <div className="controls-bar">
        <div className="topic-pills">
          {SUGGESTED_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setSelectedTopic(topic)}
              className={`topic-pill ${selectedTopic === topic ? 'active' : ''}`}
            >
              {topic}
            </button>
          ))}
        </div>

        <div className="search-box">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search topics or titles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Huddle Cards Grid */}
      {loading ? (
        <div className="empty-state">
          <p style={{ color: 'var(--text-secondary)' }}>Loading upcoming huddles...</p>
        </div>
      ) : filteredHuddles.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" style={{ margin: '0 auto 1rem' }}>
            <BookOpen size={26} />
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>
            No huddles match yet
          </h3>
          <p
            style={{
              color: 'var(--text-secondary)',
              maxWidth: '400px',
              margin: '0 auto 1.5rem',
            }}
          >
            Be the first to start a study session on this topic and invite peers to join you.
          </p>
          <Link to="/app/new" className="btn-primary">
            <Plus size={18} /> Host the first one
          </Link>
        </div>
      ) : (
        <div className="huddles-grid">
          {filteredHuddles.map((huddle) => {
            const cardContent = (
              <>
                <div>
                  <div className="card-top">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span className="topic-tag">{huddle.topic || 'General'}</span>
                      {huddle.isSample && (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            color: 'var(--text-muted)',
                            background: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid var(--border-subtle)',
                            padding: '0.18rem 0.55rem',
                            borderRadius: '999px',
                          }}
                        >
                          Preview
                        </span>
                      )}
                    </div>
                    <span className="time-badge">
                      <Calendar size={14} />
                      {fmt(huddle.starts_at)}
                    </span>
                  </div>
                  <h3 className="huddle-title">{huddle.title}</h3>
                  <p className="huddle-desc">
                    {huddle.description || 'Collaborative peer study session.'}
                  </p>
                </div>

                <div className="card-footer">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Users size={15} />
                    {huddle.memberCount} / {huddle.capacity || 8} spots
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      color: '#ff8a70',
                      fontWeight: 600,
                    }}
                  >
                    {huddle.isSample ? 'Host this topic' : 'Join room'} <ArrowRight size={15} />
                  </span>
                </div>
              </>
            )

            if (huddle.isSample) {
              return (
                <div
                  key={huddle.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate('/app/new', { state: { topic: huddle.topic } })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      navigate('/app/new', { state: { topic: huddle.topic } })
                    }
                  }}
                  className="huddle-card"
                >
                  {cardContent}
                </div>
              )
            }

            return (
              <Link
                key={huddle.id}
                to={`/app/huddle/${huddle.id}`}
                className="huddle-card"
              >
                {cardContent}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
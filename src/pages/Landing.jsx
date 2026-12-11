import { Link } from 'react-router-dom'
import { Sparkles, Search, PlusCircle, MessageSquare, ArrowRight, Users } from 'lucide-react'

const FEATURES = [
  {
    icon: Search,
    title: 'Find a room',
    desc: 'Browse upcoming huddles by topic and join in one click.',
    tint: 'rgba(56, 217, 245, 0.14)',
    color: '#38d9f5',
  },
  {
    icon: PlusCircle,
    title: 'Host one',
    desc: 'Set a topic, a time and a size. Teaching is the fastest way to learn.',
    tint: 'rgba(255, 107, 74, 0.16)',
    color: '#ff7a59',
  },
  {
    icon: MessageSquare,
    title: 'Talk live',
    desc: 'Every huddle has its own chat for members, in real time.',
    tint: 'rgba(155, 109, 255, 0.16)',
    color: '#b794ff',
  },
]

export default function Landing() {
  return (
    <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '0 1.5rem 4.5rem' }}>
      {/* Top Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.25rem 0',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <Link to="/" className="logo">
          huddle
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Link
            to="/login"
            style={{
              color: 'var(--text-secondary)',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '0.92rem',
              padding: '0.5rem 0.9rem',
            }}
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="btn-primary"
            style={{ padding: '0.55rem 1.2rem', fontSize: '0.9rem' }}
          >
            Sign up
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: '2.75rem',
          alignItems: 'center',
          padding: '4rem 0 3.5rem',
        }}
      >
        <div>
          <span className="hero-badge">
            <Sparkles size={13} /> Peer Study Sessions
          </span>
          <h1
            style={{
              fontSize: 'clamp(2.4rem, 5vw, 3.65rem)',
              lineHeight: 1.08,
              marginBottom: '1.15rem',
            }}
          >
            Study together,{' '}
            <span
              style={{
                background: 'var(--gradient-text)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              on purpose.
            </span>
          </h1>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '1.06rem',
              maxWidth: '500px',
              marginBottom: '2rem',
            }}
          >
            Join small peer-led study rooms for the subject you&apos;re stuck on, or host one for
            the subject you&apos;ve cracked. Chat live, show up, get unstuck.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
            <Link to="/signup" className="btn-primary">
              Start a huddle <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-ghost">
              Explore rooms
            </Link>
          </div>
        </div>

        {/* Live Room Preview Card */}
        <div
          className="huddle-card"
          style={{
            padding: '1.75rem',
            cursor: 'default',
            background:
              'linear-gradient(160deg, rgba(155, 109, 255, 0.11) 0%, rgba(22, 20, 38, 0.85) 45%, rgba(255, 107, 74, 0.08) 100%)',
            boxShadow: '0 24px 60px -20px rgba(0, 0, 0, 0.75)',
          }}
        >
          <div>
            <div className="card-top">
              <span className="topic-tag">Chemistry</span>
              <span
                className="time-badge"
                style={{ color: '#4ade80', fontWeight: 600 }}
              >
                ● Live Room
              </span>
            </div>
            <h3 className="huddle-title" style={{ fontSize: '1.28rem' }}>
              Organic chemistry reactions &amp; mechanisms
            </h3>
            <p className="huddle-desc" style={{ marginBottom: '1.4rem' }}>
              Walking through SN1/SN2 practice problems, stereochemistry, and exam tips together.
            </p>
            <div
              style={{
                background: 'var(--bg-inset)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '14px',
                padding: '0.9rem 1rem',
                fontSize: '0.86rem',
                color: 'var(--text-secondary)',
                marginBottom: '1.35rem',
              }}
            >
              <strong style={{ color: '#ffb057' }}>Maya:</strong> Anyone have a clean trick for
              spotting bulky bases?
            </div>
          </div>

          <div className="card-footer">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Users size={15} /> 5 / 8 spots active
            </span>
            <span style={{ color: '#ff7a59', fontWeight: 600 }}>Real-time chat</span>
          </div>
        </div>
      </section>

      {/* 3-Card Feature Strip */}
      <section className="huddles-grid">
        {FEATURES.map(({ icon: Icon, title, desc, tint, color }) => (
          <div key={title} className="huddle-card" style={{ cursor: 'default' }}>
            <div>
              <div
                className="empty-icon"
                style={{
                  background: tint,
                  color,
                  border: `1px solid ${tint}`,
                  marginBottom: '1.1rem',
                }}
              >
                <Icon size={21} />
              </div>
              <h3 className="huddle-title">{title}</h3>
              <p className="huddle-desc" style={{ WebkitLineClamp: 'unset', lineClamp: 'unset', marginBottom: 0 }}>
                {desc}
              </p>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}

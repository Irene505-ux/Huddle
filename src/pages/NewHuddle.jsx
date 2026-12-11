import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import { useAuth } from '../AuthContext'
import { Sparkles, ArrowRight } from 'lucide-react'

const QUICK_TOPICS = ['Chemistry', 'Computer Science', 'Math', 'Biology', 'Languages']

export default function NewHuddle() {
  const { user } = useAuth()
  const nav = useNavigate()
  const location = useLocation()

  const [f, setF] = useState({
    title: '',
    topic: '',
    description: '',
    starts_at: '',
    capacity: 8,
  })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const suggestedTopic = location.state?.topic
    if (suggestedTopic && !f.topic) {
      setF((prev) => ({ ...prev, topic: suggestedTopic }))
    }
  }, [location.state])

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setErr('')
    setBusy(true)

    const { data, error } = await supabase
      .from('huddles')
      .insert({
        title: f.title.trim(),
        topic: f.topic.trim(),
        description: f.description.trim(),
        capacity: Number(f.capacity),
        starts_at: new Date(f.starts_at).toISOString(),
        host_id: user.id,
      })
      .select()
      .single()

    if (error) {
      setBusy(false)
      setErr(error.message)
      return
    }

    await supabase.from('members').insert({
      huddle_id: data.id,
      user_id: user.id,
    })

    nav(`/app/huddle/${data.id}`)
  }

  return (
    <div className="dashboard-wrapper" style={{ maxWidth: '640px' }}>
      <div
        className="huddle-card"
        style={{
          padding: '2rem',
          cursor: 'default',
        }}
      >
        <div>
          <span className="hero-badge" style={{ marginBottom: '0.6rem' }}>
            <Sparkles size={13} /> New Study Session
          </span>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
            Host a huddle
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.6rem' }}>
            Set a topic, pick a start time, and open a room for peers to join.
          </p>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <label
                htmlFor="huddle-title"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}
              >
                Title
              </label>
              <input
                id="huddle-title"
                type="text"
                required
                value={f.title}
                onChange={set('title')}
                placeholder="Organic chemistry: reaction mechanisms"
              />
            </div>

            <div>
              <label
                htmlFor="huddle-topic"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}
              >
                Topic
              </label>
              <input
                id="huddle-topic"
                type="text"
                required
                value={f.topic}
                onChange={set('topic')}
                placeholder="Chemistry"
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.55rem' }}>
                {QUICK_TOPICS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setF({ ...f, topic: item })}
                    className={`topic-pill ${
                      f.topic.toLowerCase() === item.toLowerCase() ? 'active' : ''
                    }`}
                    style={{ padding: '0.3rem 0.75rem', fontSize: '0.78rem' }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="huddle-desc"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}
              >
                What will you cover?
              </label>
              <textarea
                id="huddle-desc"
                rows={3}
                value={f.description}
                onChange={set('description')}
                placeholder="Practice problems, key concepts, or exam prep goals..."
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
              }}
            >
              <div>
                <label
                  htmlFor="huddle-starts"
                  style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}
                >
                  Starts
                </label>
                <input
                  id="huddle-starts"
                  type="datetime-local"
                  required
                  value={f.starts_at}
                  onChange={set('starts_at')}
                />
              </div>

              <div>
                <label
                  htmlFor="huddle-capacity"
                  style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}
                >
                  Max people
                </label>
                <input
                  id="huddle-capacity"
                  type="number"
                  min={2}
                  max={50}
                  required
                  value={f.capacity}
                  onChange={set('capacity')}
                />
              </div>
            </div>

            {err && (
              <p style={{ color: '#f87171', fontSize: '0.86rem', marginTop: '0.15rem' }}>
                {err}
              </p>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={busy}
              style={{ width: '100%', marginTop: '0.4rem' }}
            >
              {busy ? 'Creating huddle...' : 'Create huddle'}
              {!busy && <ArrowRight size={17} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
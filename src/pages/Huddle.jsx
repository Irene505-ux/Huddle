import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../supabase'
import { useAuth } from '../AuthContext'
import { fmt } from './Dashboard'
import { Calendar, Users, Send, Trash2, ArrowLeft, LogIn, MessageSquare } from 'lucide-react'

export default function Huddle() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()

  const [huddle, setHuddle] = useState(null)
  const [members, setMembers] = useState([])
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [sending, setSending] = useState(false)

  const end = useRef(null)

  const isMember = Boolean(user && members.some((m) => m.user_id === user.id))
  const isHost = Boolean(user && huddle && huddle.host_id === user.id)

  const loadHuddle = useCallback(async () => {
    if (!id) {
      setErr('Missing huddle ID.')
      setLoading(false)
      return
    }

    try {
      const { data: hData, error: hErr } = await supabase
        .from('huddles')
        .select('*')
        .eq('id', id)
        .single()

      if (hErr || !hData) {
        setErr(hErr?.message || 'Huddle not found.')
        setHuddle(null)
        setLoading(false)
        return
      }

      setHuddle(hData)
      setErr('')

      const { data: mData } = await supabase
        .from('members')
        .select('user_id, profiles(name)')
        .eq('huddle_id', id)

      setMembers(mData || [])
    } catch (e) {
      setErr(e.message || 'Could not load huddle.')
    } finally {
      setLoading(false)
    }
  }, [id])

  const loadMsgs = useCallback(async () => {
    if (!id) return
    const { data, error } = await supabase
      .from('messages')
      .select('id, body, created_at, user_id, profiles(name)')
      .eq('huddle_id', id)
      .order('created_at', { ascending: true })

    if (!error && data) {
      setMsgs(data)
    }
  }, [id])

  useEffect(() => {
    setLoading(true)
    loadHuddle()
  }, [loadHuddle])

  useEffect(() => {
    if (!isMember || !id) return

    loadMsgs()

    const ch = supabase
      .channel(`huddle-${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `huddle_id=eq.${id}` },
        () => {
          loadMsgs()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
    }
  }, [isMember, id, loadMsgs])

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs])

  async function join() {
    if (!user || !id) return
    const { error } = await supabase
      .from('members')
      .insert({ huddle_id: id, user_id: user.id })

    if (error) {
      setErr(error.message)
      return
    }
    await loadHuddle()
  }

  async function send(e) {
    e.preventDefault()
    if (!text.trim() || !user || !id || sending) return

    const body = text.trim()
    setText('')
    setSending(true)

    const { error } = await supabase
      .from('messages')
      .insert({ huddle_id: id, user_id: user.id, body })

    setSending(false)
    if (error) {
      setErr(error.message)
      setText(body)
      return
    }
    await loadMsgs()
  }

  async function remove() {
    if (!id) return
    if (!confirm('Delete this huddle for everyone?')) return
    const { error } = await supabase.from('huddles').delete().eq('id', id)
    if (error) {
      setErr(error.message)
      return
    }
    nav('/app')
  }

  if (loading) {
    return (
      <div className="dashboard-wrapper" style={{ maxWidth: '820px' }}>
        <div className="empty-state">
          <p style={{ color: 'var(--text-secondary)' }}>Loading huddle room...</p>
        </div>
      </div>
    )
  }

  if (!huddle) {
    return (
      <div className="dashboard-wrapper" style={{ maxWidth: '640px' }}>
        <div className="empty-state">
          <h2 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>
            {err || 'Huddle not found'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            This session may have ended or been removed.
          </p>
          <Link to="/app" className="btn-primary">
            <ArrowLeft size={17} /> Back to Browse
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-wrapper" style={{ maxWidth: '860px' }}>
      <div style={{ marginBottom: '1rem' }}>
        <Link
          to="/app"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: 'var(--text-secondary)',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 500,
          }}
        >
          <ArrowLeft size={16} /> Back to huddles
        </Link>
      </div>

      {/* Huddle Header Card */}
      <div className="huddle-card" style={{ padding: '1.75rem', cursor: 'default', marginBottom: '1.25rem' }}>
        <div>
          <div className="card-top">
            <span className="topic-tag">{huddle.topic || 'General'}</span>
            <span className="time-badge">
              <Calendar size={14} /> {fmt(huddle.starts_at)}
            </span>
          </div>

          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{huddle.title}</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            {huddle.description || 'Collaborative peer study session.'}
          </p>
        </div>

        <div className="card-footer" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <Users size={15} /> {members.length} / {huddle.capacity || 8} members
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            {!isMember && (
              <button type="button" onClick={join} className="btn-primary" style={{ padding: '0.55rem 1.15rem', fontSize: '0.88rem' }}>
                <LogIn size={16} /> Join huddle
              </button>
            )}
            {isHost && (
              <button
                type="button"
                onClick={remove}
                className="btn-ghost"
                style={{
                  padding: '0.52rem 1rem',
                  fontSize: '0.88rem',
                  color: '#f87171',
                  borderColor: 'rgba(248, 113, 113, 0.35)',
                }}
              >
                <Trash2 size={15} /> Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {err && (
        <p style={{ color: '#f87171', fontSize: '0.88rem', marginBottom: '1rem' }}>{err}</p>
      )}

      {/* Live Chat Box */}
      <div className="huddle-card" style={{ padding: '1.5rem', cursor: 'default' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontWeight: 700,
            fontSize: '1rem',
            marginBottom: '1rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <MessageSquare size={17} style={{ color: '#ff7a59' }} />
          <span>Room Chat</span>
        </div>

        {!isMember ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)' }}>
            <p style={{ marginBottom: '1rem' }}>Join this huddle to view and send messages in real time.</p>
            <button type="button" onClick={join} className="btn-primary">
              Join huddle to chat
            </button>
          </div>
        ) : (
          <>
            <div
              style={{
                maxHeight: '360px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.7rem',
                paddingRight: '0.25rem',
                marginBottom: '1rem',
              }}
            >
              {msgs.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '1.5rem 0' }}>
                  No messages yet. Say hello to kick off the session!
                </p>
              ) : (
                msgs.map((m) => {
                  const mine = m.user_id === user?.id
                  const senderName = mine
                    ? 'You'
                    : m.profiles?.name || 'Peer'
                  return (
                    <div
                      key={m.id}
                      style={{
                        alignSelf: mine ? 'flex-end' : 'flex-start',
                        maxWidth: '78%',
                        background: mine
                          ? 'rgba(255, 107, 74, 0.16)'
                          : 'var(--bg-inset)',
                        border: mine
                          ? '1px solid rgba(255, 107, 74, 0.35)'
                          : '1px solid var(--border-subtle)',
                        borderRadius: '14px',
                        padding: '0.65rem 0.95rem',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          color: mine ? '#ffb057' : '#a6a1bc',
                          marginBottom: '0.2rem',
                        }}
                      >
                        {senderName}
                      </div>
                      <div style={{ fontSize: '0.92rem', color: 'var(--text-primary)', wordBreak: 'break-word' }}>
                        {m.body}
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={end} />
            </div>

            <form onSubmit={send} style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Write a message to the group..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                style={{ borderRadius: '999px' }}
              />
              <button
                type="submit"
                className="btn-primary"
                disabled={sending || !text.trim()}
                style={{ padding: '0.75rem 1.15rem', flexShrink: 0 }}
              >
                <Send size={17} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
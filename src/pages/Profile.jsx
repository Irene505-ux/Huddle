import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import { useAuth } from '../AuthContext'
import { fmt } from './Dashboard'
import {
  Sparkles,
  LogOut,
  Save,
  Plus,
  Calendar,
  Users,
  Edit3,
  Check,
  X,
  Trash2,
  ArrowUpRight,
} from 'lucide-react'

function toDatetimeLocalValue(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  const offsetMs = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16)
}

function getInitials(name, email) {
  const source = (name || email || 'H').trim()
  const parts = source.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export default function Profile() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [hostedHuddles, setHostedHuddles] = useState([])

  const [loadingProfile, setLoadingProfile] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileStatus, setProfileStatus] = useState('')
  const [profileError, setProfileError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({
    title: '',
    topic: '',
    description: '',
    starts_at: '',
    capacity: 8,
  })
  const [savingHuddleId, setSavingHuddleId] = useState(null)
  const [huddleError, setHuddleError] = useState('')

  const loadProfileAndHuddles = useCallback(async () => {
    if (!user?.id) return
    setLoadingProfile(true)
    setProfileError('')

    const [profileRes, huddlesRes] = await Promise.all([
      supabase.from('profiles').select('name, bio').eq('id', user.id).single(),
      supabase
        .from('huddles')
        .select('*, members(count)')
        .eq('host_id', user.id)
        .order('starts_at', { ascending: true }),
    ])

    if (profileRes.data) {
      setName(profileRes.data.name || user.user_metadata?.full_name || '')
      setBio(profileRes.data.bio || '')
    } else {
      setName(user.user_metadata?.full_name || '')
    }

    if (profileRes.error && profileRes.error.code !== 'PGRST116') {
      setProfileError(profileRes.error.message)
    }

    if (!huddlesRes.error && huddlesRes.data) {
      setHostedHuddles(huddlesRes.data)
    }

    setLoadingProfile(false)
  }, [user])

  useEffect(() => {
    loadProfileAndHuddles()
  }, [loadProfileAndHuddles])

  async function handleSaveProfile(e) {
    e.preventDefault()
    if (!user?.id) return

    setSavingProfile(true)
    setProfileError('')
    setProfileStatus('')

    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      name: name.trim(),
      bio: bio.trim(),
    })

    setSavingProfile(false)
    if (error) {
      setProfileError(error.message)
      return
    }

    setProfileStatus('Profile updated!')
    setTimeout(() => setProfileStatus(''), 3000)
  }

  function startEditingHuddle(huddle) {
    setHuddleError('')
    setEditingId(huddle.id)
    setEditForm({
      title: huddle.title || '',
      topic: huddle.topic || '',
      description: huddle.description || '',
      starts_at: toDatetimeLocalValue(huddle.starts_at),
      capacity: huddle.capacity || 8,
    })
  }

  function cancelEditingHuddle() {
    setEditingId(null)
    setHuddleError('')
  }

  async function handleSaveHuddle(e, huddleId) {
    e.preventDefault()
    setHuddleError('')
    setSavingHuddleId(huddleId)

    const payload = {
      title: editForm.title.trim(),
      topic: editForm.topic.trim(),
      description: editForm.description.trim(),
      capacity: Number(editForm.capacity) || 8,
      ...(editForm.starts_at ? { starts_at: new Date(editForm.starts_at).toISOString() } : {}),
    }

    const { error } = await supabase
      .from('huddles')
      .update(payload)
      .eq('id', huddleId)
      .eq('host_id', user.id)

    setSavingHuddleId(null)
    if (error) {
      setHuddleError(error.message)
      return
    }

    setEditingId(null)
    await loadProfileAndHuddles()
  }

  async function handleDeleteHuddle(huddleId) {
    if (!confirm('Delete this hosted huddle?')) return
    setHuddleError('')

    const { error } = await supabase
      .from('huddles')
      .delete()
      .eq('id', huddleId)
      .eq('host_id', user.id)

    if (error) {
      setHuddleError(error.message)
      return
    }

    setHostedHuddles((prev) => prev.filter((h) => h.id !== huddleId))
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="dashboard-wrapper" style={{ maxWidth: '920px' }}>
      {/* Top Identity Banner */}
      <section className="hero-banner" style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '18px',
              background: 'var(--gradient-brand)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 800,
              fontSize: '1.25rem',
              color: '#fff',
              boxShadow: '0 10px 24px -6px rgba(255, 107, 74, 0.55)',
              flexShrink: 0,
            }}
          >
            {getInitials(name, user?.email)}
          </div>

          <div>
            <span className="hero-badge" style={{ marginBottom: '0.35rem' }}>
              <Sparkles size={13} /> Learner Profile
            </span>
            <h1 style={{ fontSize: '1.8rem', lineHeight: 1.15 }}>
              {name.trim() || 'Your profile'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {user?.email} · {hostedHuddles.length}{' '}
              {hostedHuddles.length === 1 ? 'hosted huddle' : 'hosted huddles'}
            </p>
          </div>
        </div>

        <button type="button" onClick={handleLogout} className="btn-ghost">
          <LogOut size={16} /> Log out
        </button>
      </section>

      {/* Editable Profile Form Card */}
      <section className="huddle-card" style={{ padding: '1.85rem', cursor: 'default', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.3rem' }}>Edit details</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1.35rem' }}>
            Update how your name and study focus appear to peers in huddles.
          </p>

          {loadingProfile ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading profile...</p>
          ) : (
            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div>
                <label
                  htmlFor="profile-name"
                  style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}
                >
                  Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your display name"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-bio"
                  style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}
                >
                  About you
                </label>
                <textarea
                  id="profile-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Subjects you're studying, topics you love teaching, or your goals..."
                />
              </div>

              {profileError && (
                <p style={{ color: '#f87171', fontSize: '0.86rem' }}>{profileError}</p>
              )}

              {profileStatus && (
                <p style={{ color: '#4ade80', fontSize: '0.86rem', fontWeight: 600 }}>
                  {profileStatus}
                </p>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-start', paddingTop: '0.2rem' }}>
                <button type="submit" className="btn-primary" disabled={savingProfile}>
                  <Save size={16} />
                  {savingProfile ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Hosted Huddles Section */}
      <section>
        <div className="controls-bar" style={{ marginBottom: '1.15rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '0.2rem' }}>Huddles you host</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Edit details, adjust capacity, or jump into your rooms.
            </p>
          </div>

          <Link to="/app/new" className="btn-primary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.88rem' }}>
            <Plus size={16} /> Host a huddle
          </Link>
        </div>

        {huddleError && (
          <p style={{ color: '#f87171', fontSize: '0.88rem', marginBottom: '1rem' }}>{huddleError}</p>
        )}

        {hostedHuddles.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>No hosted huddles yet</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.35rem' }}>
              Create a study room and it will show up right here for easy management.
            </p>
            <Link to="/app/new" className="btn-primary">
              <Plus size={17} /> Create your first huddle
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {hostedHuddles.map((huddle) => {
              const isEditing = editingId === huddle.id
              const memberCount = huddle.members?.[0]?.count ?? 1

              return (
                <div key={huddle.id} className="huddle-card" style={{ padding: '1.5rem', cursor: 'default' }}>
                  {isEditing ? (
                    <form
                      onSubmit={(e) => handleSaveHuddle(e, huddle.id)}
                      style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
                    >
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                          gap: '0.85rem',
                        }}
                      >
                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                            Title
                          </label>
                          <input
                            type="text"
                            required
                            value={editForm.title}
                            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                            Topic
                          </label>
                          <input
                            type="text"
                            required
                            value={editForm.topic}
                            onChange={(e) => setEditForm({ ...editForm, topic: e.target.value })}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={editForm.description}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        />
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                          gap: '0.85rem',
                        }}
                      >
                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                            Starts
                          </label>
                          <input
                            type="datetime-local"
                            required
                            value={editForm.starts_at}
                            onChange={(e) => setEditForm({ ...editForm, starts_at: e.target.value })}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                            Max people
                          </label>
                          <input
                            type="number"
                            min={2}
                            max={50}
                            required
                            value={editForm.capacity}
                            onChange={(e) => setEditForm({ ...editForm, capacity: e.target.value })}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end', paddingTop: '0.25rem' }}>
                        <button
                          type="button"
                          onClick={cancelEditingHuddle}
                          className="btn-ghost"
                          style={{ padding: '0.52rem 0.95rem', fontSize: '0.85rem' }}
                        >
                          <X size={15} /> Cancel
                        </button>
                        <button
                          type="submit"
                          className="btn-primary"
                          disabled={savingHuddleId === huddle.id}
                          style={{ padding: '0.52rem 1.05rem', fontSize: '0.85rem' }}
                        >
                          <Check size={15} />
                          {savingHuddleId === huddle.id ? 'Saving...' : 'Save huddle'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div>
                        <div className="card-top">
                          <span className="topic-tag">{huddle.topic || 'General'}</span>
                          <span className="time-badge">
                            <Calendar size={14} /> {fmt(huddle.starts_at)}
                          </span>
                        </div>

                        <h3 className="huddle-title" style={{ fontSize: '1.2rem' }}>
                          {huddle.title}
                        </h3>
                        <p className="huddle-desc" style={{ WebkitLineClamp: 'unset', lineClamp: 'unset', marginBottom: '1rem' }}>
                          {huddle.description || 'Collaborative peer study session.'}
                        </p>
                      </div>

                      <div className="card-footer" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Users size={15} /> {memberCount} / {huddle.capacity || 8} spots
                        </span>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => startEditingHuddle(huddle)}
                            className="btn-ghost"
                            style={{ padding: '0.42rem 0.85rem', fontSize: '0.82rem' }}
                          >
                            <Edit3 size={14} /> Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteHuddle(huddle.id)}
                            className="btn-ghost"
                            style={{
                              padding: '0.42rem 0.85rem',
                              fontSize: '0.82rem',
                              color: '#f87171',
                              borderColor: 'rgba(248, 113, 113, 0.3)',
                            }}
                          >
                            <Trash2 size={14} /> Delete
                          </button>

                          <Link
                            to={`/app/huddle/${huddle.id}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              color: '#ff7a59',
                              fontWeight: 600,
                              fontSize: '0.86rem',
                              textDecoration: 'none',
                              marginLeft: '0.25rem',
                            }}
                          >
                            Open room <ArrowUpRight size={15} />
                          </Link>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
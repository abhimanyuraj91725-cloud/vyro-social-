import { useEffect, useState } from 'react'
import {
  Home, Search, PlusSquare, User, MessageCircle,
  Compass, Bell, Image, X, LogOut, Trash2
} from 'lucide-react'
import { supabase } from './supabase'

function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return Math.floor(s / 60) + 'm ago'
  if (s < 86400) return Math.floor(s / 3600) + 'h ago'
  return Math.floor(s / 86400) + 'd ago'
}

function Avatar({ url, name, large }) {
  return (
    <div className={large ? 'avatar avatar-lg' : 'avatar'}>
      {url ? <img src={url} alt="" /> : (name || '?')[0].toUpperCase()}
    </div>
  )
}

function Auth() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setErr(''); setMsg('')
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email, password, options: { data: { username: username.trim() } }
      })
      if (error) setErr(error.message)
      else if (!data.session) setMsg('Account ban gaya! Email check karke confirm karein, phir login karein.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setErr(error.message)
    }
    setBusy(false)
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h1 className="logo">VYRO<span>.</span></h1>
        <p className="tagline">Connect. Create. Share.</p>
        {mode === 'signup' && (
          <input className="field" placeholder="Username" value={username}
            onChange={(e) => setUsername(e.target.value)} required minLength={3} />
        )}
        <input className="field" type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input className="field" type="password" placeholder="Password (min 6)" value={password}
          onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        {err && <p className="error-text">{err}</p>}
        {msg && <p className="ok-text">{msg}</p>}
        <button className="primary-btn full" disabled={busy}>
          {busy ? 'Please wait...' : mode === 'login' ? 'Login' : 'Sign Up'}
        </button>
        <button type="button" className="ghost-btn"
          onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErr(''); setMsg('') }}>
          {mode === 'login' ? 'Naya account banayein' : 'Pehle se account hai? Login'}
        </button>
      </form>
    </div>
  )
}

function Main({ session }) {
  const [active, setActive] = useState('Home')
  const [showCreate, setShowCreate] = useState(false)
  const [postText, setPostText] = useState('')
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [fullName, setFullName] = useState('')
  const [bio, setBio] = useState('')
  const [file, setFile] = useState(null)
  const [profileMsg, setProfileMsg] = useState('')
  const user = session.user

  const menu = [
    { name: 'Home', icon: Home },
    { name: 'Explore', icon: Compass },
    { name: 'Search', icon: Search },
    { name: 'Notifications', icon: Bell },
    { name: 'Messages', icon: MessageCircle },
    { name: 'Profile', icon: User }
  ]

  async function loadPosts() {
    const { data, error: err } = await supabase
      .from('posts')
      .select('id, content, created_at, user_id, profiles(username, avatar_url)')
      .order('created_at', { ascending: false })
      .limit(50)
    if (err) setError(err.message)
    else setPosts(data || [])
    setLoading(false)
  }

  useEffect(() => {
    loadPosts()
    supabase.from('profiles').select('*').eq('id', user.id).single()
      .then(({ data }) => setProfile(data))
  }, [])

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setBio(profile.bio || '')
    }
  }, [profile])

  async function createPost() {
    setBusy(true); setError('')
    const { error: err } = await supabase.from('posts').insert({ content: postText.trim(), user_id: user.id })
    if (err) setError(err.message)
    else { setPostText(''); setShowCreate(false); await loadPosts() }
    setBusy(false)
  }

  async function deletePost(id) {
    const { error: err } = await supabase.from('posts').delete().eq('id', id)
    if (err) setError(err.message)
    else setPosts(posts.filter((p) => p.id !== id))
  }

  async function saveProfile() {
    setBusy(true); setError(''); setProfileMsg('')
    let avatar_url = profile?.avatar_url || null
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Photo 2MB se chhoti honi chahiye')
        setBusy(false)
        return
      }
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
      const path = user.id + '/' + Date.now() + '.' + ext
      const { error: upErr } = await supabase.storage.from('avatars').upload(path, file, { contentType: file.type })
      if (upErr) { setError(upErr.message); setBusy(false); return }
      avatar_url = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl
    }
    const { data, error: err } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim(), bio: bio.trim(), avatar_url })
      .eq('id', user.id)
      .select()
      .single()
    if (err) setError(err.message)
    else {
      setProfile(data); setFile(null)
      setProfileMsg('Profile save ho gayi!')
      loadPosts()
    }
    setBusy(false)
  }

  const logout = () => supabase.auth.signOut()
  const myPosts = posts.filter((p) => p.user_id === user.id).length

  return (
    <div className="app">
      <aside className="sidebar">
        <h1 className="logo">VYRO<span>.</span></h1>
        <p className="tagline">Connect. Create. Share.</p>

        <nav>
          {menu.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={active === name ? 'nav-item active' : 'nav-item'}
              onClick={() => setActive(name)}
            >
              <Icon size={21} />
              <span>{name}</span>
            </button>
          ))}
          <button className="nav-item" onClick={() => setShowCreate(true)}>
            <PlusSquare size={21} />
            <span>Create Post</span>
          </button>
          <button className="nav-item" onClick={logout}>
            <LogOut size={21} />
            <span>Logout</span>
          </button>
        </nav>

        <div className="sidebar-bottom">VYRO © 2026</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <h2>{active}</h2>
          <button className="icon-button" aria-label="Notifications">
            <Bell size={21} />
          </button>
        </header>

        {error && <p className="error-text">{error}</p>}

        {active === 'Home' && (
          <>
            <section className="welcome">
              <span className="eyebrow">YOUR SOCIAL SPACE</span>
              <h1>Welcome{profile ? ', ' : ' to '}<span>{profile ? profile.username : 'VYRO'}.</span></h1>
              <p>Discover people, share your moments and stay connected.</p>
              <button className="primary-btn" onClick={() => setShowCreate(true)}>
                <PlusSquare size={18} /> Create a post
              </button>
            </section>

            <section className="feed-heading">
              <h2>Your Feed</h2>
              <span>Latest updates</span>
            </section>

            {loading ? (
              <p className="muted">Loading...</p>
            ) : posts.length === 0 ? (
              <div className="empty-feed">
                <div className="empty-icon"><Image size={28} /></div>
                <h3>Your feed starts here</h3>
                <p>When people share posts, they will appear here.</p>
              </div>
            ) : (
              posts.map((p) => (
                <article className="post-card" key={p.id}>
                  <div className="post-head">
                    <Avatar url={p.profiles?.avatar_url} name={p.profiles?.username} />
                    <div className="post-meta">
                      <strong>@{p.profiles?.username || 'user'}</strong>
                      <span>{timeAgo(p.created_at)}</span>
                    </div>
                    {p.user_id === user.id && (
                      <button className="icon-button" onClick={() => deletePost(p.id)} aria-label="Delete post">
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                  <p className="post-text">{p.content}</p>
                </article>
              ))
            )}
          </>
        )}

        {active === 'Profile' && (
          <section className="welcome">
            <span className="eyebrow">YOUR PROFILE</span>
            <div className="profile-top">
              <Avatar large url={profile?.avatar_url} name={profile?.username} />
              <div>
                <h2>@{profile?.username || '...'}</h2>
                <p className="muted">{user.email}</p>
                <p className="muted">{myPosts} posts</p>
              </div>
            </div>
            <div className="profile-form">
              <label className="ghost-btn">
                Photo badlein
                <input type="file" accept="image/*" hidden
                  onChange={(e) => setFile(e.target.files[0] || null)} />
              </label>
              {file && <p className="muted">{file.name}</p>}
              <input className="field" placeholder="Full name" value={fullName}
                onChange={(e) => setFullName(e.target.value)} maxLength={60} />
              <textarea className="field" placeholder="Bio" rows={3} value={bio}
                onChange={(e) => setBio(e.target.value)} maxLength={160} />
              {profileMsg && <p className="ok-text">{profileMsg}</p>}
              <button className="primary-btn" disabled={busy} onClick={saveProfile}>
                {busy ? 'Saving...' : 'Save profile'}
              </button>
              <button className="ghost-btn" onClick={logout}>Logout</button>
            </div>
          </section>
        )}

        {active !== 'Home' && active !== 'Profile' && (
          <div className="empty-feed">
            <h3>{active}</h3>
            <p>Yeh feature jaldi aa raha hai.</p>
          </div>
        )}
      </main>

      {showCreate && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Create Post</h2>
              <button className="icon-button" onClick={() => setShowCreate(false)}>
                <X size={20} />
              </button>
            </div>
            <textarea
              placeholder="What's happening?"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              maxLength={2000}
            />
            <button className="primary-btn full" disabled={!postText.trim() || busy} onClick={createPost}>
              {busy ? 'Posting...' : 'Share Post'}
            </button>
          </div>
        </div>
      )}

      <nav className="mobile-nav">
        {menu.slice(0, 4).map(({ name, icon: Icon }) => (
          <button key={name} onClick={() => setActive(name)}
            className={active === name ? 'mobile-active' : ''}>
            <Icon size={21} />
          </button>
        ))}
        <button onClick={() => setShowCreate(true)}><PlusSquare size={21} /></button>
        <button onClick={() => setActive('Profile')}><User size={21} /></button>
      </nav>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (!ready) return null
  return session ? <Main session={session} /> : <Auth />
}
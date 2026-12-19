import { useState } from 'react'
import {
  Home, Search, PlusSquare, Heart, User, MessageCircle,
  Compass, Bell, Image, X, Menu
} from 'lucide-react'

export default function App() {
  const [active, setActive] = useState('Home')
  const [showCreate, setShowCreate] = useState(false)
  const [postText, setPostText] = useState('')

  const menu = [
    { name: 'Home', icon: Home },
    { name: 'Explore', icon: Compass },
    { name: 'Search', icon: Search },
    { name: 'Notifications', icon: Bell },
    { name: 'Messages', icon: MessageCircle },
    { name: 'Profile', icon: User }
  ]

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

        <section className="welcome">
          <span className="eyebrow">YOUR SOCIAL SPACE</span>
          <h1>Welcome to <span>VYRO.</span></h1>
          <p>Discover people, share your moments and stay connected.</p>
          <button className="primary-btn" onClick={() => setShowCreate(true)}>
            <PlusSquare size={18} /> Create your first post
          </button>
        </section>

        <section className="feed-heading">
          <h2>Your Feed</h2>
          <span>Latest updates</span>
        </section>

        <div className="empty-feed">
          <div className="empty-icon"><Image size={28} /></div>
          <h3>Your feed starts here</h3>
          <p>When people share posts, they will appear here.</p>
        </div>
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
            />
            <button
              className="primary-btn full"
              disabled={!postText.trim()}
              onClick={() => {
                alert('Backend connection will be added next!')
                setShowCreate(false)
                setPostText('')
              }}
            >
              Share Post
            </button>
          </div>
        </div>
      )}

      <nav className="mobile-nav">
        {menu.slice(0, 4).map(({ name, icon: Icon }) => (
          <button
            key={name}
            onClick={() => setActive(name)}
            className={active === name ? 'mobile-active' : ''}
          >
            <Icon size={21} />
          </button>
        ))}
        <button onClick={() => setShowCreate(true)}><PlusSquare size={21} /></button>
        <button onClick={() => setActive('Profile')}><User size={21} /></button>
      </nav>
    </div>
  )
}
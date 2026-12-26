
import { useState, useEffect } from 'react'
import './App.css'

const API = 'http://localhost:5000/users'

function App() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({
    name: '',
    email: '',
    location: '',
    phone: '',
    image: ''
  })

  // READ: Load users from backend
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await fetch(API)

        if (!response.ok) throw new Error('Failed to load users')

        const data = await response.json()
        setUsers(data)
      } catch (error) {
        console.error(error)
        alert('Backend connection failed. Please start the server.')
      } finally {
        setLoading(false)
      }
    }

    loadUsers()
  }, [])

  // SEARCH
  const filtered = users.filter(user =>
    `${user.name} ${user.email} ${user.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  // OPEN CREATE / EDIT FORM
  const openForm = (user = null) => {
    setEditing(user)

    setForm(
      user
        ? { ...user }
        : {
            name: '',
            email: '',
            location: '',
            phone: '',
            image: ''
          }
    )

    setShowForm(true)
  }

  // CREATE AND UPDATE
  const saveUser = async (e) => {
    e.preventDefault()

    if (!form.name.trim() || !form.email.trim()) return

    const userData = {
      ...form,
      initials: form.name
        .split(' ')
        .map(word => word[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      color: editing ? form.color : '#dce8fa'
    }

    try {
      const response = await fetch(
        editing ? `${API}/${editing.id}` : API,
        {
          method: editing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(userData)
        }
      )

      if (!response.ok) throw new Error('Could not save user')

      const savedUser = await response.json()

      if (editing) {
        setUsers(prev =>
          prev.map(user =>
            user.id === editing.id ? savedUser : user
          )
        )
      } else {
        setUsers(prev => [...prev, savedUser])
      }

      setShowForm(false)
      setEditing(null)
    } catch (error) {
      console.error(error)
      alert('Could not save user. Check backend.')
    }
  }

  // DELETE
  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this contact?')) {
      return
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) throw new Error('Delete failed')

      setUsers(prev => prev.filter(user => user.id !== id))
      setSelected(null)
    } catch (error) {
      console.error(error)
      alert('Could not delete user.')
    }
  }

  // IMAGE UPLOAD
  const uploadImage = (e) => {
    const file = e.target.files[0]

    if (file) {
      const reader = new FileReader()

      reader.onload = () => {
        setForm(prev => ({
          ...prev,
          image: reader.result
        }))
      }

      reader.readAsDataURL(file)
    }
  }

  // SIDEBAR MENU
  const menu = [
    {
      title: 'APPS',
      items: [
        'E-commerce', 'Chat', 'Email', 'Calendar',
        'To-do', 'Social', 'Contacts', 'Invoices'
      ]
    },
    {
      title: 'CUSTOM',
      items: ['Pages', 'Authentication', 'Widgets', 'Components']
    }
  ]

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <span className="brand-icon">✦</span>
          DashBoard
        </div>

        <div className="profile-small">
          <div className="admin-avatar">A</div>

          <div>
            <strong>Admin User</strong>
            <small>Administrator</small>
          </div>

          <span>⌄</span>
        </div>

        <div className="menu-scroll">

          {menu.map(group => (
            <div className="menu-group" key={group.title}>

              <p className="menu-heading">{group.title}</p>

              {group.items.map((item, i) => (
                <button
                  key={item}
                  className={`menu-item ${item === 'Contacts' ? 'active' : ''}`}
                  onClick={() =>
                    item === 'Contacts'
                      ? setSelected(null)
                      : alert(item + ' section coming soon!')
                  }
                >
                  <span className="menu-icon">
                    {[
                      '▦', '☏', '✉', '▣', '☑', '◎',
                      '♙', '▤', '▧', '♙', '▦', '◈'
                    ][menu[0].items.includes(item) ? i : 8 + i] || '◦'}
                  </span>

                  {item}

                  {item === 'Chat' && (
                    <span className="menu-badge">4</span>
                  )}
                </button>
              ))}

            </div>
          ))}

        </div>

        <div className="sidebar-footer">
          © 2026 Dashboard
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main">

        {/* TOPBAR */}
        <header className="topbar">

          <div className="breadcrumb">
            Apps <span>/</span> <strong>Contacts</strong>
          </div>

          <div className="top-actions">
            <span>⌕</span>
            <span>♧</span>
            <span>🔔</span>
            <div className="top-avatar">A</div>
          </div>

        </header>

        <section className="content">

          {/* PAGE HEADING */}
          <div className="page-heading">

            <div>
              <h1>Contacts</h1>
              <p>Manage and organize your contacts easily.</p>
            </div>

            <button
              className="add-button"
              onClick={() => openForm()}
            >
              ＋ Create User
            </button>

          </div>

          {/* CONTACTS HEADING AND SEARCH */}
          <div className="list-heading">

            <div>
              <h2>All Contacts</h2>
              <span>{filtered.length} contacts found</span>
            </div>

            <input
              className="search"
              placeholder="⌕ Search contacts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>

          {/* CONTACT CARDS */}
          <div className="contacts-grid">

            {loading ? (
              <p>Loading contacts...</p>
            ) : (
              <>

                {filtered.map(user => (
                  <article className="contact-card" key={user.id}>

                    <div className="card-menu">

                      <button onClick={() => openForm(user)}>
                        ✎
                      </button>

                      <button onClick={() => deleteUser(user.id)}>
                        🗑
                      </button>

                    </div>

                    <div
                      className="avatar"
                      style={{
                        background: user.color || '#dce8fa'
                      }}
                    >
                      {user.image ? (
                        <img src={user.image} alt={user.name} />
                      ) : (
                        user.initials
                      )}
                    </div>

                    <h3>{user.name}</h3>

                    <p className="user-email">
                      {user.email}
                    </p>

                    <div className="contact-info">
                      <span>⌖</span>
                      {user.location || 'Location not added'}
                    </div>

                    <div className="contact-info">
                      <span>☎</span>
                      {user.phone || 'Phone not added'}
                    </div>

                    <button
                      className="view-button"
                      onClick={() => setSelected(user)}
                    >
                      View Profile
                    </button>

                  </article>
                ))}

                {filtered.length === 0 && (
                  <p className="empty">
                    No contacts found.
                  </p>
                )}

              </>
            )}

          </div>

        </section>

      </main>

      {/* CREATE / EDIT MODAL */}
      {showForm && (

        <div
          className="modal-backdrop"
          onClick={() => setShowForm(false)}
        >

          <div
            className="modal"
            onClick={e => e.stopPropagation()}
          >

            <button
              className="close"
              onClick={() => setShowForm(false)}
            >
              ×
            </button>

            <h2>
              {editing ? 'Edit Contact' : 'Create New User'}
            </h2>

            <p>Enter the contact information below.</p>

            <form onSubmit={saveUser}>

              <label>Full Name *</label>

              <input
                required
                placeholder="Enter full name"
                value={form.name}
                onChange={e =>
                  setForm({ ...form, name: e.target.value })
                }
              />

              <label>Email Address *</label>

              <input
                required
                type="email"
                placeholder="Enter email"
                value={form.email}
                onChange={e =>
                  setForm({ ...form, email: e.target.value })
                }
              />

              <label>Location</label>

              <input
                placeholder="Enter location"
                value={form.location}
                onChange={e =>
                  setForm({ ...form, location: e.target.value })
                }
              />

              <label>Phone Number</label>

              <input
                placeholder="Enter phone"
                value={form.phone}
                onChange={e =>
                  setForm({ ...form, phone: e.target.value })
                }
              />

              <label>Profile Picture</label>

              <input
                type="file"
                accept="image/*"
                onChange={uploadImage}
              />

              <button
                className="add-button full-button"
                type="submit"
              >
                {editing ? 'Save Changes' : 'Create User'}
              </button>

            </form>

          </div>

        </div>
      )}

      {/* VIEW PROFILE MODAL */}
      {selected && (

        <div
          className="modal-backdrop"
          onClick={() => setSelected(null)}
        >

          <div
            className="modal profile-modal"
            onClick={e => e.stopPropagation()}
          >

            <button
              className="close"
              onClick={() => setSelected(null)}
            >
              ×
            </button>

            <div
              className="avatar large-avatar"
              style={{
                background: selected.color || '#dce8fa'
              }}
            >
              {selected.image ? (
                <img src={selected.image} alt={selected.name} />
              ) : (
                selected.initials
              )}
            </div>

            <h2>{selected.name}</h2>

            <p>{selected.email}</p>

            <div className="detail-line">
              ⌖ &nbsp; {selected.location || 'Location not added'}
            </div>

            <div className="detail-line">
              ☎ &nbsp; {selected.phone || 'Phone not added'}
            </div>

            <button
              className="add-button full-button"
              onClick={() => {
                openForm(selected)
                setSelected(null)
              }}
            >
              Edit Profile
            </button>

          </div>

        </div>
      )}

    </div>
  )
}

export default App

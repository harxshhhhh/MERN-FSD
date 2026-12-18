import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

const API = 'http://localhost:5000/api/users'

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [users, setUsers] = useState([])
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', age: '', password: '' })
  const [login, setLogin] = useState({ email: '', password: '' })

  const headers = { Authorization: `Bearer ${token}` }

  async function loadUsers() {
    try {
      const res = await axios.get(API, { headers })
      setUsers(res.data.users || [])
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not load users')
    }
  }

  useEffect(() => {
    if (token) loadUsers()
  }, [token])

  function updateForm(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function register(e) {
    e.preventDefault()
    try {
      await axios.post(API, { ...form, age: Number(form.age) })
      setMessage('User registered. You can now log in.')
      setForm({ name: '', email: '', age: '', password: '' })
    } catch (err) {
      setMessage(err.response?.data?.message || 'Registration failed')
    }
  }

  async function signIn(e) {
    e.preventDefault()
    try {
      const res = await axios.post(`${API}/login`, login)
      localStorage.setItem('token', res.data.token)
      setToken(res.data.token)
      setMessage('Login successful')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Login failed')
    }
  }

  async function saveUser(e) {
    e.preventDefault()
    try {
      const data = { name: form.name, email: form.email, age: Number(form.age) }
      if (form.password) data.password = form.password
      await axios.put(`${API}/${editing}`, data, { headers })
      setEditing(null)
      setForm({ name: '', email: '', age: '', password: '' })
      setMessage('User updated successfully')
      loadUsers()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed')
    }
  }

  function startEdit(user) {
    setEditing(user._id)
    setForm({ name: user.name, email: user.email, age: user.age, password: '' })
  }

  async function deleteUser(id) {
    if (!window.confirm('Are you sure you want to delete this user?')) return
    try {
      await axios.delete(`${API}/${id}`, { headers })
      setMessage('User deleted successfully')
      loadUsers()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Delete failed')
    }
  }

  function logout() {
    localStorage.removeItem('token')
    setToken('')
    setUsers([])
    setMessage('Logged out')
  }

  return (
    <main className="container">
      <header>
        <div>
          <h1>User Management</h1>
          <p>Manage your users in one place</p>
        </div>
        {token && <button className="secondary" onClick={logout}>Logout</button>}
      </header>

      {message && <div className="message">{message}</div>}

      {!token ? (
        <section className="auth-grid">
          <form className="panel" onSubmit={register}>
            <h2>Create account</h2>
            <input name="name" placeholder="Full name" value={form.name} onChange={updateForm} required />
            <input name="email" type="email" placeholder="Email address" value={form.email} onChange={updateForm} required />
            <input name="age" type="number" placeholder="Age" value={form.age} onChange={updateForm} required min="1" />
            <input name="password" type="password" placeholder="Password" value={form.password} onChange={updateForm} required minLength="6" />
            <button type="submit">Register</button>
          </form>

          <form className="panel" onSubmit={signIn}>
            <h2>Sign in</h2>
            <input type="email" placeholder="Email address" value={login.email} onChange={e => setLogin({ ...login, email: e.target.value })} required />
            <input type="password" placeholder="Password" value={login.password} onChange={e => setLogin({ ...login, password: e.target.value })} required />
            <button type="submit">Login</button>
          </form>
        </section>
      ) : (
        <section className="panel">
          <div className="section-heading">
            <h2>{editing ? 'Update user' : 'All users'}</h2>
            <button className="secondary" onClick={loadUsers}>Refresh</button>
          </div>

          {editing && (
            <form className="edit-form" onSubmit={saveUser}>
              <input name="name" placeholder="Name" value={form.name} onChange={updateForm} required />
              <input name="email" type="email" placeholder="Email" value={form.email} onChange={updateForm} required />
              <input name="age" type="number" placeholder="Age" value={form.age} onChange={updateForm} required />
              <input name="password" type="password" placeholder="New password (optional)" value={form.password} onChange={updateForm} />
              <button type="submit">Save changes</button>
              <button type="button" className="secondary" onClick={() => { setEditing(null); setForm({ name: '', email: '', age: '', password: '' }) }}>Cancel</button>
            </form>
          )}

          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Age</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id}>
                    <td>{user.name}</td><td>{user.email}</td><td>{user.age}</td>
                    <td className="actions">
                      <button onClick={() => startEdit(user)}>Edit</button>
                      <button className="danger" onClick={() => deleteUser(user._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td colSpan="4">No users found.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  )
}

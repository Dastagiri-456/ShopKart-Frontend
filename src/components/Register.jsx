
import { useState } from 'react'
import API from '../services/api'

function Register({ onRegisterSuccess }) {

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e) {
    e.preventDefault()

    try {
      setLoading(true)

      await API.post('/users/register', {
        fullName,
        email,
        password
      })

      alert('Registration successful! Please login.')

      onRegisterSuccess()

    } catch (error) {
      console.error('Registration error:', error)

      alert(
        error.response?.data?.message ||
        'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">

      <h2>Create ShopKart Account</h2>

      <form onSubmit={handleRegister}>

        <input
          type="text"
          placeholder="Enter Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter Password (minimum 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>

      </form>

    </div>
  )
}

export default Register

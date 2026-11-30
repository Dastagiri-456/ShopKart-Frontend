
import { useState } from 'react'
import API from '../services/api'

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()

    try {
      setLoading(true)

      const response = await API.post('/users/login', {
        email,
        password
      })

      const token = response.data.token
      const role = response.data.role

      if (!token) {
        throw new Error('Login response does not contain a token.')
      }

      if (!role) {
        throw new Error('User role is missing from login response.')
      }

      // Save login details
      localStorage.setItem('token', token)
      localStorage.setItem('role', role)

      alert('Login successful!')

      // Send complete user data to App.jsx
      onLoginSuccess(response.data)

    } catch (error) {
      console.error('Login error:', error)

      alert(
        error.response?.data?.message ||
        error.message ||
        'Login failed. Please check your details.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <h2>ShopKart Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  )
}

export default Login

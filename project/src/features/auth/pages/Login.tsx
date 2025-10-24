import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { useAuth } from '../../../hooks/useAuth'

const Login: React.FC = () => {
  const { login } = useAuth()
  const nav = useNavigate()
  const loc = useLocation() as unknown as { state?: { from?: Location } }
  const [email, setEmail] = useState('admin@example.com')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null); setLoading(true)
    try {
      await login(email, password)
      const to = loc.state?.from?.pathname ?? '/'
      nav(to, { replace: true })
    } catch (err) {
      setError('Login failed. Check credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-full flex items-center justify-center">
      <form onSubmit={onSubmit} className="card card-p w-full max-w-sm">
        <h1 className="text-xl font-semibold mb-4">Sign in</h1>
        <div className="space-y-3">
          <Input label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
          {error && <div className="text-sm text-red-600">{error}</div>}
          <Button type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</Button>
        </div>
      </form>
    </div>
  )
}
export default Login

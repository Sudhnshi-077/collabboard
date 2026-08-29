import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

function Login({ setToken }) {
  const [isLogin, setIsLogin] = useState(true)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      if (isLogin) {
        const res = await axios.post(
          `${import.meta.env.VITE_API_URL}/api/auth/login`,
          { username, password }
        )
        localStorage.setItem('token', res.data.token)
        setToken(res.data.token)
        navigate('/')
      } else {
        await axios.post(
          `${import.meta.env.VITE_API_URL}/api/auth/signup`,
          { username, email, password }
        )
        setSuccessMessage('Account created! Please log in.')
        setIsLogin(true)
        setUsername('')
        setEmail('')
        setPassword('')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center">
      <div className="bg-white border border-[#DFE1E6] rounded-lg shadow-sm p-8 w-full max-w-sm">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-md bg-[#DEEBFF] flex items-center justify-center">
            <span className="text-[#0052CC] font-semibold text-sm">CB</span>
          </div>
          <span className="font-medium text-[#172B4D] text-lg">CollabBoard</span>
        </div>

        <h1 className="text-[#091E42] text-2xl font-medium mb-1">
          {isLogin ? 'Log in' : 'Create your account'}
        </h1>
        <p className="text-[#6B778C] text-sm mb-6">
          {isLogin ? 'Welcome back' : 'Get started with CollabBoard'}
        </p>

        {successMessage && (
          <p className="text-[#00875A] text-sm mb-3 bg-[#E3FCEF] rounded px-3 py-2">
            {successMessage}
          </p>
        )}
        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {!isLogin && (
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border border-[#DFE1E6] rounded-md px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#0052CC]"
            />
          )}
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="border border-[#DFE1E6] rounded-md px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#0052CC]"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-[#DFE1E6] rounded-md px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#0052CC]"
          />
          <button
            type="submit"
            className="bg-[#0052CC] text-white rounded-md py-2 text-sm font-medium mt-2 hover:bg-[#0747A6] transition"
          >
            {isLogin ? 'Log in' : 'Sign up'}
          </button>
        </form>

        <p className="text-[#6B778C] text-sm mt-4 text-center">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => {
              setIsLogin(!isLogin)
              setSuccessMessage('')
              setError('')
            }}
            className="text-[#0052CC] font-medium hover:underline"
          >
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default Login
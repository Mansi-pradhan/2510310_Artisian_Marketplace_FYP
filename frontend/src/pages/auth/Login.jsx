import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthButton from '../../components/auth/AuthButton.jsx'
import AuthInput from '../../components/auth/AuthInput.jsx'
import AuthLayout from '../../components/auth/AuthLayout.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { hasErrors, validateLogin } from '../../utils/validation.js'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [unverifiedEmail, setUnverifiedEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const values = {
      email: String(formData.get('email') || ''),
      password: String(formData.get('password') || ''),
    }
    const validationErrors = validateLogin(values)
    setErrors(validationErrors)
    setMessage('')
    setUnverifiedEmail('')

    if (hasErrors(validationErrors)) return

    setIsLoading(true)
    try {
      await login({ ...values, rememberMe })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setMessage(error.message)
      if (/verify your email/i.test(error.message)) setUnverifiedEmail(values.email)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout page="login">
      <p className="text-[9px] font-semibold tracking-wide text-terracotta">YOUR ACCOUNT</p>
      <h2 className="mt-2 font-display text-3xl tracking-tight text-ink">Welcome back</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted">Sign in to your little corner of the handmade world.</p>

      <form className="mt-5 flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <AuthInput id="email" name="email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" error={errors.email} />
        <AuthInput id="password" name="password" label="Password" type="password" placeholder="Enter your password" autoComplete="current-password" error={errors.password} showPassword={showPassword} onTogglePassword={() => setShowPassword(!showPassword)} />

        <div className="flex items-center justify-between text-[11px]">
          <label className="inline-flex items-center gap-2 text-muted">
            <input className="size-3 accent-terracotta" type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />
            Remember me
          </label>
          <button className="text-terracotta hover:underline" type="button" onClick={() => setMessage('Password reset is not available yet.')}>Forgot password?</button>
        </div>

        <AuthButton isLoading={isLoading}>Sign in</AuthButton>
      </form>

      {message && <p className="mt-3 rounded bg-[#f8eae6] px-3 py-2 text-xs leading-relaxed text-[#963a28]" role="alert">{message}</p>}
      {unverifiedEmail && (
        <Link
          className="mt-2 inline-block text-xs font-semibold text-terracotta hover:underline"
          to="/verify-otp"
          state={{ verificationEmail: unverifiedEmail }}
        >Resend your verification code</Link>
      )}

      <p className="mt-5 text-center text-[11px] text-muted">
        New to the artisan? <Link className="font-semibold text-terracotta hover:underline" to="/register">Create an account</Link>
      </p>

      <div className="mt-6 rounded bg-[#eaf0e8] p-3 text-[10px] leading-relaxed text-maker-green">
        <strong className="block font-semibold">A maker? You’re in the right place.</strong>
        <span>Use the same account to buy, learn, and manage your artisan studio.</span>
      </div>
    </AuthLayout>
  )
}

export default Login

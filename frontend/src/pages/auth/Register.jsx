import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthButton from '../../components/auth/AuthButton.jsx'
import AuthInput from '../../components/auth/AuthInput.jsx'
import AuthLayout from '../../components/auth/AuthLayout.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { hasErrors, validateRegistration } from '../../utils/validation.js'

function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [showPasswords, setShowPasswords] = useState(false)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const values = {
      name: String(formData.get('name') || ''),
      email: String(formData.get('email') || '').trim(),
      password: String(formData.get('password') || ''),
      confirmPassword: String(formData.get('confirmPassword') || ''),
    }
    const validationErrors = validateRegistration(values)
    setErrors(validationErrors)
    setMessage('')

    if (hasErrors(validationErrors)) return

    setIsLoading(true)
    try {
      const result = await register({ name: values.name, email: values.email, password: values.password })
      const verificationEmail = result.email || values.email
      sessionStorage.setItem('pendingVerificationEmail', verificationEmail)
      sessionStorage.setItem('otpResendAvailableAt', String(Date.now() + 60_000))
      navigate('/verify-otp', {
        replace: true,
        state: { verificationEmail, information: result.message },
      })
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout page="register">
      <p className="text-[9px] font-semibold tracking-wide text-terracotta">JOIN THE COMMUNITY</p>
      <h2 className="mt-2 font-display text-3xl tracking-tight text-ink">Create your account</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted">Discover handmade pieces, learn a craft, and meet your makers.</p>

      <form className="mt-5 flex flex-col gap-3.5" onSubmit={handleSubmit} noValidate>
        <AuthInput id="name" name="name" label="Full name" placeholder="Your full name" autoComplete="name" maxLength={100} error={errors.name} />
        <AuthInput id="email" name="email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" error={errors.email} />
        <AuthInput id="password" name="password" label="Password" type="password" placeholder="Create a password" autoComplete="new-password" error={errors.password} showPassword={showPasswords} onTogglePassword={() => setShowPasswords(!showPasswords)} />
        <AuthInput id="confirmPassword" name="confirmPassword" label="Confirm password" type="password" placeholder="Enter your password again" autoComplete="new-password" error={errors.confirmPassword} showPassword={showPasswords} onTogglePassword={() => setShowPasswords(!showPasswords)} />
        <p className="-mt-2 text-[10px] leading-relaxed text-muted">Use at least 8 characters, including an uppercase letter, a lowercase letter, a number, and a symbol.</p>
        <AuthButton isLoading={isLoading}>Create account</AuthButton>
      </form>

      {message && <p className="mt-3 rounded bg-[#f8eae6] px-3 py-2 text-xs leading-relaxed text-[#963a28]" role="alert">{message}</p>}

      <p className="mt-5 text-center text-[11px] text-muted">
        Already have an account? <Link className="font-semibold text-terracotta hover:underline" to="/login">Sign in</Link>
      </p>

      <div className="mt-6 rounded bg-[#eaf0e8] p-3 text-[10px] leading-relaxed text-maker-green">
        <strong className="block font-semibold">Make things? Make yourself at home.</strong>
        <span>You can set up your artisan studio whenever you’re ready.</span>
      </div>
    </AuthLayout>
  )
}

export default Register

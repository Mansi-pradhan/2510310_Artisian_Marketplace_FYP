import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthButton from '../../components/auth/AuthButton.jsx'
import AuthInput from '../../components/auth/AuthInput.jsx'
import AuthLayout from '../../components/auth/AuthLayout.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

function getInitialCountdown(email) {
  const savedEmail = sessionStorage.getItem('pendingVerificationEmail')
  if (!email || savedEmail !== email) return 0

  const availableAt = Number(sessionStorage.getItem('otpResendAvailableAt') || 0)
  return Math.max(0, Math.ceil((availableAt - Date.now()) / 1000))
}

function VerifyOtp() {
  const { verifyRegistration, resendRegistrationCode } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email] = useState(() => (
    location.state?.verificationEmail || sessionStorage.getItem('pendingVerificationEmail') || ''
  ))
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [codeError, setCodeError] = useState('')
  const [message, setMessage] = useState(location.state?.information || '')
  const [isLoading, setIsLoading] = useState(false)
  const [resendCountdown, setResendCountdown] = useState(() => getInitialCountdown(email))

  useEffect(() => {
    if (email) sessionStorage.setItem('pendingVerificationEmail', email)
  }, [email])

  useEffect(() => {
    if (resendCountdown <= 0) return undefined
    const timer = window.setTimeout(() => setResendCountdown(resendCountdown - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendCountdown])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setCodeError('')
    setMessage('')

    if (!/^\d{6}$/.test(code)) {
      setCodeError('Enter the six-digit code from your email.')
      return
    }

    setIsLoading(true)
    try {
      await verifyRegistration({ email, otp: code })
      sessionStorage.removeItem('pendingVerificationEmail')
      sessionStorage.removeItem('otpResendAvailableAt')
      navigate('/dashboard', { replace: true })
    } catch (verificationError) {
      setError(verificationError.message)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleResendCode() {
    setIsLoading(true)
    setError('')
    setMessage('')

    try {
      const result = await resendRegistrationCode(email)
      const availableAt = Date.now() + 60_000
      sessionStorage.setItem('otpResendAvailableAt', String(availableAt))
      setResendCountdown(60)
      setMessage(result.message || 'If the account needs verification, a code has been sent.')
    } catch (resendError) {
      setError(resendError.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout page="verify">
      <div className="mb-5 flex size-12 items-center justify-center rounded-full bg-[#f0ece2] text-terracotta" aria-hidden="true">
        <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
          <path d="m4.5 7 7.5 5.5L19.5 7" />
        </svg>
      </div>

      <p className="text-[9px] font-semibold tracking-wide text-terracotta">ONE LAST STEP</p>
      <h2 className="mt-2 font-display text-3xl tracking-tight text-ink">Check your email</h2>
      {email ? (
        <>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            We sent a six-digit verification code to <strong className="font-semibold text-ink">{email}</strong>. Enter it below to finish creating your account.
          </p>
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            <AuthInput
              id="otp"
              name="otp"
              label="Verification code"
              placeholder="000000"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(event) => { setCode(event.target.value.replace(/\D/g, '').slice(0, 6)); setCodeError('') }}
              inputClassName="text-center text-lg font-semibold tracking-[0.55em] placeholder:tracking-[0.55em]"
              error={codeError}
              autoFocus
            />
            <AuthButton isLoading={isLoading}>Verify email</AuthButton>
          </form>

          {message && <p className="mt-3 rounded bg-[#eaf0e8] px-3 py-2 text-xs leading-relaxed text-maker-green" role="status">{message}</p>}

          <div className="mt-5 flex flex-col items-center gap-3 text-center text-[11px]">
            <p className="text-muted">Didn’t receive the email?</p>
            <button
              className="font-semibold text-terracotta hover:underline disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              onClick={handleResendCode}
              disabled={isLoading || resendCountdown > 0}
            >
              {resendCountdown > 0 ? `Resend code in ${resendCountdown}s` : 'Resend verification code'}
            </button>
            <Link className="text-muted hover:text-ink" to="/register">Use a different email address</Link>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-xs leading-relaxed text-muted">We need the email address you used to create your account before we can verify it.</p>
          <Link className="mt-6 inline-flex w-full items-center justify-center rounded bg-terracotta px-4 py-3 text-xs font-semibold text-white no-underline hover:bg-[#963a28]" to="/register">Return to registration</Link>
        </>
      )}

      {error && <p className="mt-3 rounded bg-[#f8eae6] px-3 py-2 text-xs leading-relaxed text-[#963a28]" role="alert">{error}</p>}

      <div className="mt-6 rounded bg-[#eaf0e8] p-3 text-[10px] leading-relaxed text-maker-green">
        <strong className="block font-semibold">Your handmade world is almost ready.</strong>
        <span>This extra step helps keep your account safe.</span>
      </div>
    </AuthLayout>
  )
}

export default VerifyOtp

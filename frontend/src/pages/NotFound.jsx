import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-5 text-center">
      <p className="text-xs font-semibold tracking-wide text-terracotta">404</p>
      <h1 className="mt-3 font-display text-4xl text-ink">Page not found</h1>
      <p className="mt-3 text-sm text-muted">That page doesn’t exist.</p>
      <Link className="mt-6 text-sm font-semibold text-terracotta hover:underline" to="/login">Back to sign in</Link>
    </main>
  )
}

export default NotFound

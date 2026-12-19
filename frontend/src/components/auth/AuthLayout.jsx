import { Link } from 'react-router-dom'
import AuthBackground from './AuthBackground.jsx'

function AuthLayout({ children, page = 'login' }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-300 flex-col bg-paper px-5 sm:px-8 lg:px-11">
      <header className="flex min-h-19 items-center justify-between border-b border-soft-line">
        <Link className="flex flex-col text-ink no-underline" to="/login" aria-label="The Artisan home">
          <span className="font-display text-xl leading-none tracking-tight">the artisan</span>
          <span className="mt-1 text-[7px] tracking-widest text-muted">MARKETPLACE &amp; CRAFTS</span>
        </Link>
        <span className="text-xs text-terracotta">Back to marketplace</span>
      </header>

      <div className="mx-auto grid w-full max-w-230 flex-1 items-center gap-8 py-8 md:grid-cols-[1.08fr_0.92fr] md:gap-12 lg:gap-28">
        <AuthBackground page={page} />
        <section className="mx-auto w-full max-w-78 py-5">{children}</section>
      </div>

      <footer className="flex min-h-12 flex-wrap items-center justify-between gap-3 border-t border-soft-line py-3 text-[10px] text-muted">
        <span>© The artisan · Made with care.</span>
        <nav className="flex gap-4 sm:gap-6" aria-label="Footer">
          <span>Help &amp; support</span>
          <span>Privacy policy</span>
          <span>Terms of use</span>
        </nav>
      </footer>
    </main>
  )
}

export default AuthLayout

import { useAuth } from '../../context/AuthContext.jsx'
import Button from '../../components/common/Button.jsx'

function Dashboard() {
  const { logout } = useAuth()

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-5">
      <section className="w-full max-w-lg rounded bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold tracking-wide text-terracotta">THE ARTISAN</p>
        <h1 className="mt-3 font-display text-3xl text-ink">Your dashboard</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">This is a placeholder for the future signed-in dashboard.</p>
        <Button className="mt-6" onClick={logout}>Sign out</Button>
      </section>
    </main>
  )
}

export default Dashboard

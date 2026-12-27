import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import MarketplaceLayout from '../../components/dashboard/MarketplaceLayout.jsx'
import { marketplaceService } from '../../services/marketplace.service.js'

const roleNames = { admin: 'Admin', seller: 'Seller', buyer: 'Buyer' }

function AdminDashboard() {
  const [overview, setOverview] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    let active = true
    marketplaceService.getAdminOverview().then((result) => { if (!active) return; setOverview(result.overview); setUsers(result.users) }).catch((err) => { if (active) setError(err.message) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  async function changeRole(id, role) {
    setError(''); setNotice('')
    try { const { user } = await marketplaceService.updateUserRole(id, role); setUsers((current) => current.map((item) => item._id === id ? { ...item, ...user } : item)); setNotice(`${user.name} is now a ${roleNames[role].toLowerCase()}.`) } catch (err) { setError(err.message) }
  }
  const stats = [
    { label: 'Community accounts', value: overview?.users ?? '—', tone: 'bg-[#f0ece3]' },
    { label: 'Buyer accounts', value: overview?.roles?.buyer || 0, tone: 'bg-white' },
    { label: 'Seller accounts', value: overview?.roles?.seller || 0, tone: 'bg-[#e9eee7]' },
    { label: 'Products · courses · requests', value: overview ? `${overview.products} · ${overview.courses} · ${overview.customRequests}` : '—', tone: 'bg-white' },
  ]
  return <MarketplaceLayout><main className="mx-auto max-w-6xl px-5 py-7 sm:px-8"><p className="text-[9px] font-semibold uppercase tracking-wide text-terracotta">Application administration</p><h1 className="mt-2 font-display text-3xl sm:text-4xl">A clear view of the community.</h1><p className="mt-2 text-xs text-muted">Manage accounts, keep an eye on the catalog, and review buyer requests.</p>
    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{stats.map((stat) => <article key={stat.label} className={`rounded-lg p-4 ${stat.tone}`}><p className="text-[9px] uppercase tracking-wide text-muted">{stat.label}</p><p className="mt-2 font-display text-2xl">{stat.value}</p></article>)}</div>
    <div className="mt-5 flex flex-wrap gap-2"><Link to="/seller-studio" className="rounded bg-terracotta px-4 py-2.5 text-[10px] font-semibold text-white">Manage products & courses</Link><Link to="/custom-orders" className="rounded border border-soft-line bg-white px-4 py-2.5 text-[10px]">Review custom requests</Link><Link to="/workshops" className="rounded border border-soft-line bg-white px-4 py-2.5 text-[10px]">View learning catalog</Link></div>
    {notice && <p role="status" className="mt-4 rounded bg-[#e9eee7] px-3 py-2 text-xs text-maker-green">{notice}</p>}{error && <p role="alert" className="mt-4 rounded bg-[#f9e9e4] px-3 py-2 text-xs text-terracotta">{error}</p>}
    <section className="mt-7 overflow-hidden rounded-lg border border-[#eeeae2] bg-white"><div className="flex flex-wrap items-end justify-between gap-3 border-b border-soft-line p-4"><div><h2 className="font-display text-2xl">Community accounts</h2><p className="mt-1 text-[10px] text-muted">Assign buyer or seller access. Admin accounts remain protected.</p></div><span className="text-[10px] text-muted">{users.length} shown</span></div>{loading ? <p className="p-5 text-sm text-muted">Loading admin overview…</p> : users.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left"><thead className="bg-[#fbfaf7] text-[9px] uppercase tracking-wide text-muted"><tr><th className="px-4 py-3 font-medium">Member</th><th className="px-4 py-3 font-medium">Email</th><th className="px-4 py-3 font-medium">Verified</th><th className="px-4 py-3 font-medium">Access role</th></tr></thead><tbody className="divide-y divide-soft-line">{users.map((member) => <tr key={member._id}><td className="px-4 py-3 text-xs font-medium">{member.name}</td><td className="px-4 py-3 text-[10px] text-muted">{member.email}</td><td className="px-4 py-3 text-[10px]">{member.emailVerified ? 'Verified' : 'Pending'}</td><td className="px-4 py-3"><select aria-label={`Role for ${member.name}`} value={member.role} onChange={(event) => changeRole(member._id, event.target.value)} className="rounded border border-soft-line bg-white px-2 py-1.5 text-[10px]"><option value="buyer">Buyer</option><option value="seller">Seller</option><option value="admin">Admin</option></select></td></tr>)}</tbody></table></div> : <p className="p-5 text-sm text-muted">No accounts to show.</p>}</section>
  </main></MarketplaceLayout>
}

export default AdminDashboard

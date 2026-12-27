import { useEffect, useState } from 'react'
import MarketplaceLayout from '../../components/dashboard/MarketplaceLayout.jsx'
import { marketplaceService } from '../../services/marketplace.service.js'
import { useAuth } from '../../context/AuthContext.jsx'

const categories = ['All workshops', 'Pottery', 'Crochet', 'Painting', 'Textiles']
const dateLabel = (date) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(date))

function Workshops() {
  const { user } = useAuth()
  const canBook = ['buyer', 'admin'].includes(user?.role)
  const [workshops, setWorkshops] = useState([])
  const [category, setCategory] = useState('All workshops')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showMyBookings, setShowMyBookings] = useState(false)
  useEffect(() => {
    let active = true
    marketplaceService.getWorkshops().then(({ workshops: items }) => { if (active) setWorkshops(items) }).catch((err) => { if (active) setError(err.message) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  async function reserve(id) {
    setNotice('')
    try { const result = await marketplaceService.bookWorkshop(id); setWorkshops((current) => current.map((item) => item._id === id ? result.workshop : item)); setNotice(result.message) } catch (err) { setNotice(err.message) }
  }
  const visible = showMyBookings ? workshops : workshops.filter((item) => category === 'All workshops' || item.category.toLowerCase().includes(category.toLowerCase()))
  async function showBookings() {
    setNotice('')
    try { const result = await marketplaceService.getMyWorkshops(); setWorkshops(result.workshops); setShowMyBookings(true) } catch (err) { setNotice(err.message) }
  }
  async function showAllWorkshops() {
    setShowMyBookings(false)
    setCategory('All workshops')
    try { const result = await marketplaceService.getWorkshops(); setWorkshops(result.workshops) } catch (err) { setNotice(err.message) }
  }
  return <MarketplaceLayout><main className="mx-auto max-w-6xl px-5 py-7 sm:px-8">
    <p className="text-[9px] font-semibold uppercase tracking-wide text-terracotta">Learn a skill. Meet a maker.</p>
    <div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-display text-3xl sm:text-4xl">A new skill. A slower moment.</h1><p className="mt-2 text-xs text-muted">Small, welcoming workshops led by independent makers.</p></div>{canBook && <button onClick={showMyBookings ? showAllWorkshops : showBookings} className="rounded border border-soft-line bg-white px-3 py-2 text-[10px]">{showMyBookings ? 'Browse workshops' : 'My bookings'}</button>}</div>
    <section className="mt-6 flex flex-col gap-4 rounded-lg bg-[#e9eee7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-display text-lg text-[#55715b]">Your first steps with clay.</p><p className="mt-1 text-[10px] text-[#637565]">Try something new with a maker by your side.</p></div><a href="#workshops" className="rounded bg-terracotta px-4 py-2.5 text-center text-[10px] font-semibold text-white hover:bg-[#963a28]">Browse workshops</a></section>
    <section id="workshops" className="mt-7"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-display text-2xl">{showMyBookings ? 'Your workshop bookings.' : 'Find your next creative spark.'}</h2><p className="mt-1 text-[10px] text-muted">{showMyBookings ? 'Your upcoming time with the makers.' : 'Choose a craft and learn at your own pace.'}</p></div>{!showMyBookings && <div className="flex gap-1.5 overflow-x-auto">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full px-3 py-1.5 text-[9px] ${category === item ? 'bg-[#292e28] text-white' : 'bg-[#f0ece3] text-muted'}`}>{item}</button>)}</div>}</div>
      {notice && <p role="status" className="mt-4 rounded bg-[#e9eee7] px-3 py-2 text-xs text-maker-green">{notice}</p>}
      {error && <p role="alert" className="mt-5 text-xs text-terracotta">{error}</p>}
      {loading ? <p className="py-12 text-center text-sm text-muted">Loading workshops…</p> : visible.length ? <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map((item, index) => <article key={item._id} className="overflow-hidden rounded-lg border border-[#eeeae2] bg-white"><div className={`workshop-art workshop-art--${index % 3} relative aspect-[1.8/1]`}><span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9px]">{item.category}</span></div><div className="p-4"><div className="flex items-start justify-between gap-2"><h3 className="font-display text-lg leading-tight">{item.title}</h3><span className="shrink-0 text-[10px] font-semibold">{dateLabel(item.date)}</span></div><p className="mt-1 text-[10px] text-muted">with {item.maker} · {item.duration}</p><p className="mt-3 min-h-[42px] text-[11px] leading-5 text-[#686860]">{item.description}</p><div className="mt-4 flex items-center justify-between border-t border-soft-line pt-3"><div><p className="text-[11px] font-semibold">NPR {Number(item.price).toLocaleString('en-IN')}</p><p className="mt-1 text-[9px] text-muted">{showMyBookings ? 'Your place is reserved' : `${item.seats} seats left · ${item.level}`}</p></div>{canBook && <button disabled={!item.seats || showMyBookings} onClick={() => reserve(item._id)} className="rounded bg-terracotta px-3 py-2 text-[10px] font-semibold text-white disabled:bg-[#b8b5ad]">{showMyBookings ? 'Reserved' : item.seats ? 'Reserve a seat' : 'Fully booked'}</button>}</div></div></article>)}</div> : <div className="mt-5 rounded-lg bg-white px-5 py-10 text-center"><h3 className="font-display text-xl">{error ? 'Workshops are unavailable right now.' : showMyBookings ? 'You haven’t booked a workshop yet.' : 'New workshops are on their way.'}</h3><p className="mt-2 text-xs text-muted">{error ? 'Please try again in a moment.' : showMyBookings ? 'Find a class and save yourself a little time to create.' : 'Check back soon for a new maker-led class.'}</p></div>}
    </section>
    <section className="mt-8 grid gap-3 rounded-lg bg-[#f0ece3] p-5 sm:grid-cols-3"><div><p className="font-display text-lg">Make something by hand.</p><p className="mt-1 text-[10px] text-muted">No experience needed to begin.</p></div><div className="sm:border-l sm:border-[#dcd6ca] sm:pl-5"><p className="text-[11px] font-semibold">Small groups</p><p className="mt-1 text-[10px] text-muted">Time and space to learn together.</p></div><div className="sm:border-l sm:border-[#dcd6ca] sm:pl-5"><p className="text-[11px] font-semibold">Made meaningful</p><p className="mt-1 text-[10px] text-muted">Support the people behind the craft.</p></div></section>
  </main></MarketplaceLayout>
}

export default Workshops

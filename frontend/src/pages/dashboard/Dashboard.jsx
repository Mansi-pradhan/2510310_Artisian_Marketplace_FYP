import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

function Icon({ name, size = 16, className = '', fill = 'none' }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /><path d="M8 11h8M8 14h5" /></>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" fill={fill} />,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  }
  return <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

const crafts = ['All handmade', 'Pottery', 'Crochet & knitting', 'Paintings', 'Carpets & textiles', 'Home décor']
const products = [
  { name: 'Speckled everyday mug', maker: 'Maya Ceramics', price: 'NPR 1,250', status: 'Available', craft: 'Pottery', tone: 'mug' },
  { name: 'Meadow crochet tote', maker: 'The Wool Room', price: 'NPR 2,400', status: 'Available', craft: 'Crochet & knitting', tone: 'tote' },
  { name: 'Hills in the morning', maker: 'Aarav Art Studio', price: 'NPR 4,800', status: 'Out of stock', craft: 'Paintings', tone: 'painting' },
  { name: 'Handwoven cushion', maker: 'Loom & Line', price: 'NPR 1,850', status: 'Temporarily unavailable', craft: 'Carpets & textiles', tone: 'cushion' },
]

function Dashboard() {
  const { user, logout } = useAuth()
  const [activeCraft, setActiveCraft] = useState('All handmade')
  const [query, setQuery] = useState('')
  const [liked, setLiked] = useState([])
  const [accountOpen, setAccountOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const visibleProducts = products.filter((product) => {
    const matchesCraft = activeCraft === 'All handmade' || product.craft === activeCraft || (activeCraft === 'Home décor' && product.craft === 'Carpets & textiles')
    const matchesQuery = `${product.name} ${product.maker} ${product.craft}`.toLowerCase().includes(query.toLowerCase())
    return matchesCraft && matchesQuery
  })
  const toggleLike = (name) => setLiked((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-[#e8e4dc] bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-[66px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link to="/dashboard" className="shrink-0 leading-none" aria-label="The Artisan home">
            <span className="block font-display text-[24px] tracking-[-1.2px]">the artisan</span>
            <span className="mt-1 block text-[6px] font-medium tracking-[.12em] text-muted">MARKETPLACE & LEARNING</span>
          </Link>
          <nav className="hidden h-full items-center gap-8 md:flex" aria-label="Main navigation">
            <a href="#marketplace" className="flex h-full items-center border-b-2 border-terracotta pt-0.5 text-[12px] font-semibold text-terracotta">Marketplace</a>
            <a href="#makers" className="text-[12px] text-muted transition hover:text-ink">Learn</a>
            <a href="#classes" className="text-[12px] text-muted transition hover:text-ink">Workshops</a>
            <a href="#products" className="text-[12px] text-muted transition hover:text-ink">Custom orders <span className="ml-1 text-[#d95da8]">•</span></a>
          </nav>
          <div className="flex items-center gap-3 sm:gap-5">
            <a href="#search" aria-label="Search marketplace" className="hidden text-ink transition hover:text-terracotta sm:block"><Icon name="search" size={18} /></a>
            <a href="#help" aria-label="Messages" className="hidden text-ink transition hover:text-terracotta sm:block"><Icon name="message" size={18} /></a>
            <a href="#products" aria-label="Shopping bag" className="hidden text-ink transition hover:text-terracotta sm:block"><Icon name="bag" size={18} /></a>
            <div className="relative">
              <button onClick={() => setAccountOpen(!accountOpen)} className="hidden min-h-9 items-center gap-2 rounded border border-[#e7e3db] bg-white px-3 text-[11px] transition hover:border-[#c9bfb0] sm:flex" aria-expanded={accountOpen}>
                <Icon name="user" size={14} className="text-muted" /> {user?.name ? user.name.split(' ')[0] : 'My account'}
              </button>
              {accountOpen && <div className="absolute right-0 top-11 z-40 w-40 rounded-lg border border-soft-line bg-white p-2 shadow-lg"><p className="truncate px-2 py-2 text-xs text-muted">{user?.email || 'Your account'}</p><button onClick={logout} className="w-full rounded px-2 py-2 text-left text-xs text-terracotta hover:bg-paper">Sign out</button></div>}
            </div>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-1 md:hidden" aria-label={mobileOpen ? 'Close menu' : 'Open menu'}><Icon name={mobileOpen ? 'close' : 'menu'} size={20} /></button>
          </div>
        </div>
        {mobileOpen && <nav className="grid gap-1 border-t border-soft-line bg-paper px-5 py-3 md:hidden"><a className="rounded px-3 py-2 text-sm text-terracotta" href="#marketplace" onClick={() => setMobileOpen(false)}>Marketplace</a><a className="rounded px-3 py-2 text-sm text-muted" href="#makers" onClick={() => setMobileOpen(false)}>Learn</a><a className="rounded px-3 py-2 text-sm text-muted" href="#classes" onClick={() => setMobileOpen(false)}>Workshops</a><button onClick={logout} className="rounded px-3 py-2 text-left text-sm text-terracotta">Sign out</button></nav>}
      </header>

      <main id="marketplace" className="mx-auto max-w-[1440px] px-5 pb-4 pt-6 sm:px-8 sm:pt-8 lg:px-12">
        <p className="mb-3 text-[9px] font-semibold uppercase tracking-[.035em] text-terracotta">A little more human. A little more handmade.</p>
        <section className="rounded-[10px] bg-[#f0ece3] px-6 py-7 sm:px-8 sm:py-8 lg:px-9 lg:py-7">
          <h1 className="font-display text-[32px] leading-[1.16] tracking-[-.8px] sm:text-[40px]">Objects with a story.<br />Skills worth sharing.</h1>
          <p className="mt-3 max-w-[340px] text-[12px] leading-[1.5] text-muted">Discover handmade pieces, meet their makers,<br className="hidden sm:block" /> and learn a craft of your own.</p>
          <a href="#products" className="mt-4 inline-flex min-h-9 items-center rounded-md bg-terracotta px-4 text-[11px] font-medium text-white transition hover:bg-[#963a28]">Explore the collection</a>
        </section>

        <section id="search" className="mt-4" aria-label="Find handmade products">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex h-10 max-w-[800px] flex-1 items-center gap-2 border border-[#e8e4dc] bg-white px-3 text-muted focus-within:border-[#b5a99a]">
              <Icon name="search" size={17} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pottery, crochet, paintings and more" className="w-full bg-transparent text-[11px] text-ink outline-none placeholder:text-[#96938b]" />
            </label>
            <a href="#classes" className="px-2 text-[10px] text-muted transition hover:text-terracotta">Explore a craft <Icon name="arrow" className="ml-1 inline" size={12} /></a>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by craft">
            {crafts.map((craft) => <button key={craft} onClick={() => setActiveCraft(craft)} className={`shrink-0 rounded-full px-3.5 py-1.5 text-[10px] transition ${activeCraft === craft ? 'bg-[#292e28] text-white' : 'bg-[#f0ece3] text-[#5f6059] hover:bg-[#e5dfd4]'}`}>{craft}</button>)}
          </div>
        </section>

        <section id="products" className="mt-6 sm:mt-7">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div><h2 className="font-display text-[23px] leading-tight tracking-[-.3px] sm:text-[25px]">Made slowly. Loved for years.</h2><p className="mt-1 text-[10px] text-muted">Thoughtfully picked pieces, straight from the maker’s studio.</p></div>
            <a href="#products" onClick={() => { setActiveCraft('All handmade'); setQuery('') }} className="mb-0.5 shrink-0 text-[10px] text-terracotta hover:underline">View all products <Icon name="arrow" className="ml-1 inline" size={12} /></a>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 md:gap-x-6">
            {visibleProducts.map((product) => <article key={product.name} className="group min-w-0">
              <div className={`product-art product-art--${product.tone} relative mb-3 aspect-[1.28/1] overflow-hidden rounded-[8px]`} aria-label={`${product.name}, handmade by ${product.maker}`}>
                <button onClick={() => toggleLike(product.name)} aria-label={liked.includes(product.name) ? `Remove ${product.name} from saved items` : `Save ${product.name}`} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[#51564f] shadow-sm transition hover:scale-105 hover:text-terracotta"><Icon name="heart" size={15} fill={liked.includes(product.name) ? 'currentColor' : 'none'} /></button>
              </div>
              <h3 className="truncate text-[11px] font-medium sm:text-[12px]">{product.name}</h3>
              <p className="mt-1 truncate text-[10px] text-muted">{product.maker}</p>
              <p className="mt-2 text-[11px] font-semibold">{product.price}</p>
              <p className={`mt-1 text-[9px] ${product.status === 'Available' ? 'text-maker-green' : 'text-muted'}`}>{product.status}</p>
            </article>)}
            {visibleProducts.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted">No pieces found. Try a different search.</p>}
          </div>
        </section>

        <section id="classes" className="mt-6 flex flex-col gap-2 rounded-md bg-[#e9eee7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <h2 className="font-display text-[17px] text-[#55715b]">Don’t just collect it. Create it.</h2>
          <p className="text-[10px] text-[#55715b]">Learn directly from independent makers.</p>
          <a id="makers" href="#classes" className="text-[10px] font-semibold text-[#47634d] hover:underline">Find your first class <Icon name="arrow" className="ml-1 inline" size={12} /></a>
        </section>
      </main>

      <footer id="help" className="mx-auto flex max-w-[1440px] flex-col gap-3 border-t border-[#e8e4dc] px-5 py-4 text-[9px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <span className="font-display text-[16px] tracking-[-.5px] text-ink">the artisan</span><span>Made by people. Collected with purpose.</span><nav className="flex flex-wrap gap-4"><a href="#about" className="hover:text-terracotta">About us</a><a href="#help" className="hover:text-terracotta">Help & support</a><a href="#guidelines" className="hover:text-terracotta">Community guidelines</a></nav>
      </footer>
    </div>
  )
}

export default Dashboard

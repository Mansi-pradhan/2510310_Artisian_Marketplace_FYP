import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import MarketplaceLayout from '../../components/dashboard/MarketplaceLayout.jsx'
import { marketplaceService } from '../../services/marketplace.service.js'
import { useAuth } from '../../context/AuthContext.jsx'
import AdminDashboard from './AdminDashboard.jsx'

const crafts = ['All handmade', 'Pottery', 'Crochet & knitting', 'Paintings', 'Carpets & textiles', 'Home décor']
const money = (amount) => `NPR ${Number(amount || 0).toLocaleString('en-IN')}`

function Dashboard() {
  const { user } = useAuth()
  const [activeCraft, setActiveCraft] = useState('All handmade')
  const [query, setQuery] = useState('')
  const [products, setProducts] = useState([])
  const [liked, setLiked] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    marketplaceService.getProducts().then(({ products: items }) => { if (active) setProducts(items) }).catch((err) => { if (active) setError(err.message) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  const visibleProducts = products.filter((product) => (activeCraft === 'All handmade' || product.craft === activeCraft || (activeCraft === 'Home décor' && product.craft === 'Carpets & textiles')) && `${product.name} ${product.maker} ${product.craft}`.toLowerCase().includes(query.toLowerCase()))
  const toggleLike = (id) => setLiked((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  if (user?.role === 'admin') return <AdminDashboard />
  return <MarketplaceLayout><main id="marketplace" className="mx-auto max-w-[1440px] px-5 pb-4 pt-6 sm:px-8 sm:pt-8 lg:px-12">
    <p className="mb-3 text-[9px] font-semibold uppercase tracking-[.035em] text-terracotta">A little more human. A little more handmade.</p>
    <section className="rounded-[10px] bg-[#f0ece3] px-6 py-7 sm:px-8 sm:py-8 lg:px-9 lg:py-7"><h1 className="font-display text-[32px] leading-[1.16] tracking-[-.8px] sm:text-[40px]">Objects with a story.<br />Skills worth sharing.</h1><p className="mt-3 max-w-[340px] text-[12px] leading-[1.5] text-muted">Discover handmade pieces, meet their makers,<br className="hidden sm:block" /> and learn a craft of your own.</p><a href="#products" className="mt-4 inline-flex min-h-9 items-center rounded-md bg-terracotta px-4 text-[11px] font-medium text-white transition hover:bg-[#963a28]">Explore the collection</a></section>
    <section id="search" className="mt-4" aria-label="Find handmade products"><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><label className="flex h-10 max-w-[800px] flex-1 items-center gap-2 border border-[#e8e4dc] bg-white px-3 text-muted focus-within:border-[#b5a99a]"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pottery, crochet, paintings and more" className="w-full bg-transparent text-[11px] text-ink outline-none placeholder:text-[#96938b]" /></label><Link to="/workshops" className="px-2 text-[10px] text-muted transition hover:text-terracotta">Explore a craft →</Link></div><div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by craft">{crafts.map((craft) => <button key={craft} onClick={() => setActiveCraft(craft)} className={`shrink-0 rounded-full px-3.5 py-1.5 text-[10px] transition ${activeCraft === craft ? 'bg-[#292e28] text-white' : 'bg-[#f0ece3] text-[#5f6059] hover:bg-[#e5dfd4]'}`}>{craft}</button>)}</div></section>
    <section id="products" className="mt-6 sm:mt-7"><div className="mb-4 flex items-end justify-between gap-4"><div><h2 className="font-display text-[23px] leading-tight tracking-[-.3px] sm:text-[25px]">Made slowly. Loved for years.</h2><p className="mt-1 text-[10px] text-muted">Thoughtfully picked pieces, straight from the maker’s studio.</p></div><button onClick={() => { setActiveCraft('All handmade'); setQuery('') }} className="mb-0.5 shrink-0 text-[10px] text-terracotta hover:underline">View all products →</button></div>
      {loading ? <p className="py-12 text-center text-sm text-muted">Loading handmade pieces…</p> : error ? <p role="alert" className="py-8 text-center text-sm text-terracotta">{error}</p> : visibleProducts.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 md:gap-x-6">{visibleProducts.map((product, index) => <article key={product._id} className="group min-w-0"><div className={`product-art product-art--${product.craft?.toLowerCase().includes('pottery') ? 'mug' : ['tote', 'painting', 'cushion'][index % 3]} relative mb-3 aspect-[1.28/1] overflow-hidden rounded-[8px]`}><Link to={`/products/${product._id}`} className="absolute inset-0" aria-label={`View ${product.name}`} /><button onClick={() => toggleLike(product._id)} aria-label={liked.includes(product._id) ? 'Remove from saved pieces' : 'Save piece'} className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[#51564f] shadow-sm transition hover:scale-105 hover:text-terracotta"><svg width="15" height="15" viewBox="0 0 24 24" fill={liked.includes(product._id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg></button></div><Link to={`/products/${product._id}`} className="block truncate text-[11px] font-medium hover:text-terracotta sm:text-[12px]">{product.name}</Link><p className="mt-1 truncate text-[10px] text-muted">{product.maker}</p><p className="mt-2 text-[11px] font-semibold">{money(product.price)}</p><p className={`mt-1 text-[9px] ${product.status === 'available' ? 'text-maker-green' : 'text-muted'}`}>{product.status === 'available' ? 'Available' : 'Out of stock'}</p></article>)}</div> : <div className="rounded-lg bg-white px-5 py-10 text-center"><h3 className="font-display text-xl">{query ? 'No pieces match your search.' : 'New handmade pieces are on their way.'}</h3><p className="mt-2 text-xs text-muted">{query ? 'Try another search or craft.' : 'Check back soon to meet our makers.'}</p></div>}
    </section>
    <section className="mt-6 flex flex-col gap-2 rounded-md bg-[#e9eee7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"><h2 className="font-display text-[17px] text-[#55715b]">{user?.role === 'seller' ? 'Your studio, your way.' : 'Don’t just collect it. Create it.'}</h2><p className="text-[10px] text-[#55715b]">{user?.role === 'seller' ? 'Add a product or share a skill with buyers.' : 'Learn directly from independent makers.'}</p><Link to={user?.role === 'seller' ? '/seller-studio' : '/workshops'} className="text-[10px] font-semibold text-[#47634d] hover:underline">{user?.role === 'seller' ? 'Open seller studio →' : 'Find your first class →'}</Link></section>
  </main></MarketplaceLayout>
}

export default Dashboard

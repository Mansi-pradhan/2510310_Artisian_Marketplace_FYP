import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import MarketplaceLayout from '../../components/dashboard/MarketplaceLayout.jsx'
import { marketplaceService } from '../../services/marketplace.service.js'

function Cart() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    marketplaceService.getCart().then(({ cart }) => { if (active) setItems(cart.items || []) }).catch((err) => { if (active) setError(err.message) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  const subtotal = items.reduce((total, item) => total + (item.product?.price || 0) * item.quantity, 0)
  return <MarketplaceLayout><main className="mx-auto max-w-5xl px-5 py-8 sm:px-8"><p className="text-[9px] font-semibold uppercase tracking-wide text-terracotta">Your bag</p><h1 className="mt-2 font-display text-3xl">A few good things.</h1><p className="mt-1 text-xs text-muted">Handmade pieces, picked with care.</p>
    {loading ? <p className="py-14 text-center text-sm text-muted">Loading your bag…</p> : error ? <p role="alert" className="mt-6 text-sm text-terracotta">{error}</p> : items.length ? <div className="mt-6 grid gap-5 md:grid-cols-[1fr_300px]"><div className="divide-y divide-[#e8e4dc] rounded-lg border border-[#eeeae2] bg-white px-4">{items.map((item) => <article key={item._id} className="flex gap-4 py-4"><div className="product-art product-art--mug h-24 w-28 shrink-0 rounded" /><div className="min-w-0 flex-1"><Link to={`/products/${item.product?._id}`} className="text-sm font-medium hover:text-terracotta">{item.product?.name || 'Handmade piece'}</Link><p className="mt-1 text-[10px] text-muted">Made by {item.product?.maker}</p><p className="mt-2 text-[10px] text-muted">Quantity: {item.quantity}</p></div><p className="shrink-0 text-xs font-semibold">NPR {((item.product?.price || 0) * item.quantity).toLocaleString('en-IN')}</p></article>)}</div><aside className="h-fit rounded-lg bg-[#f0ece3] p-4"><h2 className="font-display text-xl">Order summary</h2><div className="mt-4 flex justify-between text-xs"><span>Subtotal</span><strong>NPR {subtotal.toLocaleString('en-IN')}</strong></div><p className="mt-3 text-[10px] leading-4 text-muted">Delivery is confirmed directly with each maker before payment.</p><button disabled className="mt-5 w-full cursor-not-allowed rounded bg-[#a7a39a] py-3 text-[10px] font-semibold text-white">Checkout coming soon</button></aside></div> : <section className="mt-6 rounded-lg bg-white px-5 py-12 text-center"><h2 className="font-display text-2xl">Your bag is taking a quiet moment.</h2><p className="mt-2 text-xs text-muted">Find something made slowly, just for you.</p><Link to="/dashboard" className="mt-5 inline-block rounded bg-terracotta px-4 py-2.5 text-[10px] font-semibold text-white">Explore the marketplace</Link></section>}
  </main></MarketplaceLayout>
}

export default Cart

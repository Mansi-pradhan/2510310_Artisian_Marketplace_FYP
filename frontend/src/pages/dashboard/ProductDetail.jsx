import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import MarketplaceLayout from '../../components/dashboard/MarketplaceLayout.jsx'
import { marketplaceService } from '../../services/marketplace.service.js'
import { useAuth } from '../../context/AuthContext.jsx'

const money = (amount) => `NPR ${Number(amount || 0).toLocaleString('en-IN')}`

function ProductDetail() {
  const { user } = useAuth()
  const canBuy = ['buyer', 'admin'].includes(user?.role)
  const { productId } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [notice, setNotice] = useState('')
  const [adding, setAdding] = useState(false)
  useEffect(() => {
    let active = true
    marketplaceService.getProduct(productId).then(({ product: item }) => { if (active) setProduct(item) }).catch((err) => { if (active) setError(err.message) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [productId])
  const unavailable = product && product.status !== 'available'
  async function addToBag() {
    setAdding(true); setNotice('')
    try { const result = await marketplaceService.addToCart(product._id, quantity); setNotice(result.message) } catch (err) { setNotice(err.message) } finally { setAdding(false) }
  }
  return <MarketplaceLayout><main className="mx-auto max-w-6xl px-5 py-5 sm:px-8">
    <div className="mb-7 text-[10px] text-muted"><Link to="/dashboard" className="hover:text-terracotta">Marketplace</Link><span className="px-2">/</span>{product?.craft || 'Product'}<span className="px-2">/</span>{product?.name || 'Product details'}</div>
    {loading ? <p className="py-20 text-center text-sm text-muted">Loading this handmade piece…</p> : error || !product ? <div className="rounded-lg bg-white p-8 text-center"><h1 className="font-display text-2xl">We couldn’t find that piece.</h1><p className="mt-2 text-sm text-muted">{error || 'It may have been moved or sold.'}</p><Link className="mt-5 inline-block text-sm text-terracotta" to="/dashboard">Return to the marketplace →</Link></div> : <>
      <div className="grid gap-8 md:grid-cols-[1.05fr_.95fr] md:gap-12">
        <div className={`product-art product-art--${product.craft?.toLowerCase().includes('pottery') ? 'mug' : 'tote'} relative aspect-[1.08/1] overflow-hidden rounded-lg bg-[#f0ece3]`}><div className="absolute inset-x-5 bottom-4 text-xs text-[#77766f]">Handmade in Nepal</div></div>
        <section className="pt-1">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-maker-green">{product.craft} <span className="px-1 text-[#b4b0a8]">·</span> handmade</p>
          <h1 className="mt-3 font-display text-3xl leading-tight sm:text-[38px]">{product.name}</h1>
          <Link to="/dashboard" className="mt-2 inline-block text-xs text-muted hover:text-terracotta">by {product.maker}</Link>
          <p className="mt-5 text-xl font-semibold">{money(product.price)}</p>
          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#e9eee7] px-3 py-1 text-[10px] text-maker-green"><span className="h-1.5 w-1.5 rounded-full bg-maker-green" />{unavailable ? 'Currently unavailable' : 'Made to order · ready to ship'}</p>
          <p className="mt-5 max-w-lg text-[13px] leading-6 text-[#66665f]">{product.description}</p>
          <div className="mt-6 grid grid-cols-2 gap-3 border-y border-soft-line py-4 text-[11px]"><div><p className="text-muted">Materials</p><p className="mt-1">{product.materials?.join(', ') || 'Made with care by the maker'}</p></div><div><p className="text-muted">Dimensions</p><p className="mt-1">{product.dimensions || 'See maker notes'}</p></div></div>
          {!unavailable && canBuy && <div className="mt-5 flex flex-wrap gap-2"><label className="flex h-10 items-center gap-3 rounded border border-soft-line bg-white px-3 text-[11px]">Quantity<select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} className="bg-transparent outline-none">{Array.from({ length: Math.max(1, Math.min(product.quantity || 1, 10)) }, (_, index) => <option key={index + 1}>{index + 1}</option>)}</select></label><button disabled={adding} onClick={addToBag} className="min-h-10 flex-1 rounded bg-terracotta px-5 text-xs font-semibold text-white hover:bg-[#963a28] disabled:opacity-60">{adding ? 'Adding…' : `Add to bag · ${money(product.price * quantity)}`}</button></div>}
          {notice && <p role="status" className={`mt-3 rounded px-3 py-2 text-xs ${notice === 'Added to your bag' ? 'bg-[#e9eee7] text-maker-green' : 'bg-[#f9e9e4] text-terracotta'}`}>{notice} {notice === 'Added to your bag' && <Link to="/cart" className="font-semibold underline">View bag</Link>}</p>}
          {user?.role === 'buyer' && <div className="mt-3 grid grid-cols-2 gap-2"><Link to="/custom-orders" className="grid min-h-9 place-items-center border border-soft-line bg-white px-3 text-[10px] hover:border-[#c9bfb0]">Ask the maker</Link><Link to="/custom-orders" className="grid min-h-9 place-items-center border border-soft-line bg-white px-3 text-[10px] hover:border-[#c9bfb0]">Request a custom piece</Link></div>}
          <div className="mt-6 rounded-lg bg-[#f0ece3] p-4"><p className="font-display text-lg">Meet {product.maker}</p><p className="mt-1 text-[11px] leading-5 text-muted">Independent maker sharing thoughtful, small-batch work with the Artisan community.</p><Link to="/dashboard" className="mt-3 inline-block text-[10px] font-semibold text-terracotta">View maker’s pieces →</Link></div>
        </section>
      </div>
      <section className="mt-10 border-t border-soft-line pt-6"><h2 className="font-display text-2xl">A little more about this piece</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-muted">Every piece is made slowly in the maker’s studio. Small variations in shape and finish are part of what makes handmade work unique.</p></section>
    </>}</main></MarketplaceLayout>
}

export default ProductDetail

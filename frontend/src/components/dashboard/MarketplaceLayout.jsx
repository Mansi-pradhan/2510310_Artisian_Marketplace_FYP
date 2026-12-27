import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { marketplaceService } from '../../services/marketplace.service.js'

function MarketplaceLayout({ children }) {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  useEffect(() => {
    if (!['buyer', 'admin'].includes(user?.role)) return undefined
    let active = true
    marketplaceService.getCart().then(({ cart }) => { if (active) setCartCount(cart.items?.reduce((total, item) => total + item.quantity, 0) || 0) }).catch(() => {})
    return () => { active = false }
  }, [user?.role])
  const links = user?.role === 'seller'
    ? [{ to: '/dashboard', label: 'Marketplace', end: true }, { to: '/seller-studio', label: 'Seller studio' }, { to: '/custom-orders', label: 'Buyer requests' }]
    : user?.role === 'admin'
      ? [{ to: '/dashboard', label: 'Marketplace', end: true }, { to: '/admin', label: 'Admin overview' }, { to: '/seller-studio', label: 'Catalog' }, { to: '/custom-orders', label: 'Requests' }]
      : [{ to: '/dashboard', label: 'Marketplace', end: true }, { to: '/workshops', label: 'Learn & workshops' }, { to: '/custom-orders', label: 'Custom orders' }]
  return <div className="min-h-screen bg-paper text-ink">
    <header className="sticky top-0 z-30 border-b border-[#e8e4dc] bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-[66px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link to="/dashboard" className="shrink-0 leading-none"><span className="block font-display text-[24px] tracking-[-1.2px]">the artisan</span><span className="mt-1 block text-[6px] font-medium tracking-[.12em] text-muted">MARKETPLACE & LEARNING</span></Link>
        <nav className="hidden h-full items-center gap-8 md:flex" aria-label="Main navigation">{links.map((link, index) => <NavLink key={`${link.to}-${link.label}`} to={link.to} end={link.end} className={({ isActive }) => `flex h-full items-center border-b-2 pt-0.5 text-[12px] transition ${isActive ? 'border-terracotta font-semibold text-terracotta' : 'border-transparent text-muted hover:text-ink'}`}>{link.label}{index === links.length - 1 && user?.role === 'buyer' && <span className="ml-1 text-[#d95da8]">•</span>}</NavLink>)}</nav>
        <details className="relative md:hidden"><summary className="list-none rounded border border-soft-line bg-white px-3 py-2 text-[10px]">Menu</summary><nav className="absolute right-0 top-10 z-40 grid min-w-44 gap-1 rounded-lg border border-soft-line bg-white p-2 shadow-lg" aria-label="Mobile navigation">{links.map((link) => <NavLink key={`${link.to}-${link.label}`} to={link.to} end={link.end} className={({ isActive }) => `rounded px-3 py-2 text-xs ${isActive ? 'bg-[#f0ece3] text-terracotta' : 'text-muted'}`}>{link.label}</NavLink>)}</nav></details>
        <div className="relative flex items-center gap-4"><Link to="/custom-orders" aria-label={user?.role === 'buyer' ? 'Custom orders and messages' : 'Buyer request messages'} className="text-ink hover:text-terracotta"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5Z" /><path d="M8 11h8M8 14h5" /></svg></Link>{['buyer', 'admin'].includes(user?.role) && <Link to="/cart" aria-label={`Shopping bag, ${cartCount} items`} className="relative hidden text-ink hover:text-terracotta sm:block"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>{cartCount > 0 && <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-terracotta px-1 text-[8px] text-white">{cartCount}</span>}</Link>}<button onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} className="min-h-9 rounded border border-[#e7e3db] bg-white px-3 text-[11px] hover:border-[#c9bfb0]">{user?.name?.split(' ')[0] || 'My account'}</button>{menuOpen && <div className="absolute right-0 top-11 z-40 w-44 rounded-lg border border-soft-line bg-white p-2 shadow-lg"><p className="truncate px-2 py-2 text-xs text-muted">{user?.email || 'Your account'}</p><button onClick={logout} className="w-full rounded px-2 py-2 text-left text-xs text-terracotta hover:bg-paper">Sign out</button></div>}</div>
      </div>
    </header>
    {children}
    <footer className="mx-auto mt-8 flex max-w-[1440px] flex-col gap-3 border-t border-[#e8e4dc] px-5 py-4 text-[9px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12"><span className="font-display text-[16px] tracking-[-.5px] text-ink">the artisan</span><span>Made by people. Collected with purpose.</span><nav className="flex gap-4"><a href="#about" className="hover:text-terracotta">About us</a><a href="#help" className="hover:text-terracotta">Help & support</a><a href="#guidelines" className="hover:text-terracotta">Community guidelines</a></nav></footer>
  </div>
}

export default MarketplaceLayout

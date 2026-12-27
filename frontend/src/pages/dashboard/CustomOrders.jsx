import { useEffect, useState } from 'react'
import MarketplaceLayout from '../../components/dashboard/MarketplaceLayout.jsx'
import { marketplaceService } from '../../services/marketplace.service.js'
import { useAuth } from '../../context/AuthContext.jsx'

const blankForm = { title: '', category: 'Pottery', description: '', budget: '', quantity: 1, neededBy: '', materials: '', deliveryArea: '', sellerId: '' }
const statusLabels = { new: 'New request', in_discussion: 'In discussion', quoted: 'Quote ready', accepted: 'In progress', closed: 'Completed' }

function CustomOrders() {
  const { user } = useAuth()
  const canCreate = user?.role === 'buyer'
  const [form, setForm] = useState(() => {
    try { return { ...blankForm, ...JSON.parse(localStorage.getItem('customOrderDraft') || '{}') } } catch { return blankForm }
  })
  const [requests, setRequests] = useState([])
  const [sellers, setSellers] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [reply, setReply] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    Promise.all([marketplaceService.getMyRequests(), canCreate ? marketplaceService.getSellers() : Promise.resolve({ sellers: [] })]).then(([{ requests: items }, { sellers: availableSellers }]) => { if (!active) return; setRequests(items); setSelectedId(items[0]?._id || ''); setSellers(availableSellers) }).catch((err) => { if (active) setError(err.message) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [canCreate])
  const selected = requests.find((item) => item._id === selectedId)
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })) }
  function saveDraft() {
    localStorage.setItem('customOrderDraft', JSON.stringify(form))
    setNotice('Draft saved on this device. You can return to it any time.')
  }
  async function submit(event) {
    event.preventDefault(); setSending(true); setError(''); setNotice('')
    try {
      const { request } = await marketplaceService.createRequest({ ...form, sellerId: form.sellerId || undefined, budget: form.budget ? Number(form.budget) : undefined, quantity: Number(form.quantity) })
      setRequests((current) => [request, ...current]); setSelectedId(request._id); setForm(blankForm); localStorage.removeItem('customOrderDraft'); setNotice('Your request has been sent to our maker matching team.')
    } catch (err) { setError(err.message) } finally { setSending(false) }
  }
  async function sendMessage(event) {
    event.preventDefault(); if (!reply.trim() || !selected) return
    setSending(true); setError('')
    try { const { request } = await marketplaceService.sendRequestMessage(selected._id, reply); setRequests((current) => current.map((item) => item._id === request._id ? request : item)); setReply('') } catch (err) { setError(err.message) } finally { setSending(false) }
  }
  return <MarketplaceLayout><main className="mx-auto max-w-6xl px-5 py-7 sm:px-8">
    <p className="text-[9px] font-semibold uppercase tracking-wide text-terracotta">Custom orders · messages</p><div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-display text-3xl sm:text-4xl">Your ideas. An artisan’s hands.</h1><p className="mt-2 text-xs text-muted">Tell us what you have in mind. We’ll help find the right maker.</p></div><span className="rounded-full bg-[#f0ece3] px-3 py-1.5 text-[9px] text-muted">Usually replies within 2 days</span></div>
    {notice && <p role="status" className="mt-4 rounded bg-[#e9eee7] px-3 py-2 text-xs text-maker-green">{notice}</p>}{error && <p role="alert" className="mt-4 rounded bg-[#f9e9e4] px-3 py-2 text-xs text-terracotta">{error}</p>}
    <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
      {canCreate ? <form onSubmit={submit} className="rounded-lg border border-[#eeeae2] bg-white p-4 sm:p-5"><div className="flex items-center justify-between"><h2 className="font-display text-xl">Tell a maker what you have in mind</h2><span className="text-[9px] text-muted">* Required</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className="form-label">What are you hoping to make? *</span><input required maxLength="140" value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. A set of handmade breakfast bowls" className="form-field" /></label>
        <label className="sm:col-span-2"><span className="form-label">Send to a specific seller</span><select value={form.sellerId} onChange={(event) => update('sellerId', event.target.value)} className="form-field"><option value="">Match me with a maker for this craft</option>{sellers.map((seller) => <option key={seller._id} value={seller._id}>{seller.name}</option>)}</select></label>
        <label><span className="form-label">Craft category *</span><select value={form.category} onChange={(event) => update('category', event.target.value)} className="form-field"><option>Pottery</option><option>Crochet & knitting</option><option>Crochet</option><option>Painting</option><option>Carpets & textiles</option><option>Textiles</option><option>Woodwork</option><option>Other</option></select></label>
        <label><span className="form-label">Materials or style</span><input maxLength="500" value={form.materials} onChange={(event) => update('materials', event.target.value)} placeholder="Colours, finish, inspiration…" className="form-field" /></label>
        <label className="sm:col-span-2"><span className="form-label">Describe your idea *</span><textarea required minLength="10" maxLength="3000" rows="4" value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Share the details that matter to you. You can add more in messages after sending." className="form-field resize-y" /></label>
        <label><span className="form-label">Your budget (NPR)</span><input min="0" type="number" value={form.budget} onChange={(event) => update('budget', event.target.value)} placeholder="Optional" className="form-field" /></label>
        <label><span className="form-label">How many?</span><input min="1" max="100" type="number" value={form.quantity} onChange={(event) => update('quantity', event.target.value)} className="form-field" /></label>
        <label><span className="form-label">When do you need it?</span><input type="date" value={form.neededBy} onChange={(event) => update('neededBy', event.target.value)} className="form-field" /></label>
        <label><span className="form-label">Delivery area</span><input maxLength="120" value={form.deliveryArea || ''} onChange={(event) => update('deliveryArea', event.target.value)} placeholder="City or area" className="form-field" /></label>
      </div><div className="mt-4 flex flex-wrap gap-2"><button disabled={sending} className="rounded bg-terracotta px-4 py-2.5 text-[10px] font-semibold text-white hover:bg-[#963a28] disabled:opacity-60">{sending ? 'Sending…' : 'Send request to maker →'}</button><button type="button" onClick={saveDraft} className="rounded border border-soft-line px-4 py-2.5 text-[10px] hover:bg-paper">Save draft</button></div><p className="mt-3 text-[9px] leading-4 text-muted">Your request is only shared with makers who match your craft and details.</p></form> : <section className="rounded-lg bg-[#e9eee7] p-5"><p className="text-[9px] font-semibold uppercase tracking-wide text-maker-green">{user?.role === 'admin' ? 'Application oversight' : 'Seller inbox'}</p><h2 className="mt-2 font-display text-2xl">{user?.role === 'admin' ? 'Custom order conversations.' : 'Buyer ideas, ready to make.'}</h2><p className="mt-2 text-xs leading-5 text-[#637565]">{user?.role === 'admin' ? 'Review requests and join a conversation when a buyer needs help.' : 'Requests are matched to your products and courses by craft. Reply with questions, timing, and a quote.'}</p><p className="mt-5 text-[10px] text-maker-green">{requests.length} conversations in your inbox</p></section>}
      <aside className="flex min-h-[460px] flex-col overflow-hidden rounded-lg border border-[#eeeae2] bg-white"><div className="flex items-center justify-between border-b border-soft-line px-4 py-3"><div><h2 className="font-display text-lg">Messages</h2><p className="mt-0.5 text-[9px] text-muted">Your custom order conversations</p></div><span className="rounded-full bg-[#e9eee7] px-2.5 py-1 text-[9px] text-maker-green">{requests.length} requests</span></div>
        {loading ? <p className="p-5 text-xs text-muted">Loading your conversations…</p> : requests.length === 0 ? <div className="flex flex-1 flex-col items-center justify-center p-7 text-center"><div className="grid h-11 w-11 place-items-center rounded-full bg-[#f0ece3] text-maker-green">✉</div><h3 className="mt-3 font-display text-lg">Your maker messages live here.</h3><p className="mt-1 max-w-xs text-[10px] leading-4 text-muted">Send a custom request and keep the details, questions, and updates together in one place.</p><div className="mt-5 w-full rounded-lg bg-[#f6f4ee] p-3 text-left"><p className="text-[9px] font-semibold text-maker-green">What happens next</p><p className="mt-1 text-[9px] leading-4 text-muted">We’ll match your idea with a maker and let you know when they reply.</p></div></div> : <>
          <div className="flex gap-2 overflow-x-auto border-b border-soft-line p-3">{requests.map((item) => <button key={item._id} onClick={() => setSelectedId(item._id)} className={`min-w-[150px] rounded-md p-2 text-left ${selectedId === item._id ? 'bg-[#e9eee7]' : 'bg-[#f6f4ee]'}`}><p className="truncate text-[10px] font-semibold">{item.title}</p><p className="mt-1 text-[9px] text-muted">{statusLabels[item.status]}</p></button>)}</div>
          {selected && <><div className="flex-1 space-y-3 overflow-y-auto bg-[#fbfaf7] p-4">{selected.messages?.map((message) => <div key={message._id} className={`max-w-[90%] rounded-lg p-3 ${String(message.sender) === String(selected.customer) ? 'ml-auto bg-[#e9eee7]' : 'bg-white shadow-sm'}`}><div className="flex justify-between gap-3"><span className="text-[9px] font-semibold">{message.senderName}</span><time className="text-[8px] text-muted">{new Date(message.createdAt).toLocaleDateString()}</time></div><p className="mt-1 text-[10px] leading-5">{message.body}</p></div>)}</div><form onSubmit={sendMessage} className="flex gap-2 border-t border-soft-line p-3"><input value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Write a message…" maxLength="2000" className="min-w-0 flex-1 rounded border border-soft-line px-3 text-[10px] outline-none focus:border-[#b5a99a]" /><button disabled={!reply.trim() || sending || selected.status === 'closed'} className="rounded bg-terracotta px-3 text-[10px] font-semibold text-white disabled:opacity-50">Send</button></form></>}
        </>}
      </aside>
    </div>
  </main></MarketplaceLayout>
}

export default CustomOrders

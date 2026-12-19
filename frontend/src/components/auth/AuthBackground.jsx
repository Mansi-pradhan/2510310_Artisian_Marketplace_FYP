const benefits = [
  { number: '01', title: 'Find something meaningful', description: 'Save handmade pieces and follow your favourite makers.' },
  { number: '02', title: 'Make room for a new skill', description: 'Pick up where you left off with classes and workshops.' },
  { number: '03', title: 'Connect with the hands behind it', description: 'Keep your custom orders and conversations in one place.' },
]

function AuthBackground({ page = 'login' }) {
  const isRegistration = page === 'register'
  const isVerification = page === 'verify'

  return (
    <aside className="flex min-h-105 flex-col rounded bg-[#f0ece2] p-7 sm:p-9 lg:min-h-120" aria-label="The Artisan community">
      <p className="text-[9px] font-semibold tracking-wide text-terracotta">A LITTLE MORE HUMAN. A LITTLE MORE HANDMADE.</p>
      <h1 className="mt-4 font-display text-4xl leading-tight tracking-tight text-ink sm:text-[42px]">
        {isRegistration ? <>Your next chapter,<br />handmade.</> : isVerification ? <>One small step,<br />then you’re in.</> : <>Good to have<br />you here.</>}
      </h1>
      <p className="mt-3 max-w-65 text-xs leading-relaxed text-muted">
        {isRegistration
          ? 'Join a community that celebrates slow making, small studios, and everyday creativity.'
          : isVerification
            ? 'A quick email check keeps your account safe and your handmade world close.'
            : 'A place for things made with care, and people who care about making.'}
      </p>
      <ul className="mt-auto space-y-5 py-7">
        {benefits.map((benefit) => (
          <li className="grid grid-cols-[18px_1fr] gap-2" key={benefit.number}>
            <span className="text-[10px] font-semibold text-terracotta">{benefit.number}</span>
            <span>
              <strong className="block text-xs font-medium text-ink">{benefit.title}</strong>
              <small className="mt-1 block text-[10px] leading-relaxed text-muted">{benefit.description}</small>
            </span>
          </li>
        ))}
      </ul>
      <p className="border-t border-[#e5dfd3] pt-4 font-display text-xs text-maker-green">Made by people. Collected with purpose.</p>
    </aside>
  )
}

export default AuthBackground

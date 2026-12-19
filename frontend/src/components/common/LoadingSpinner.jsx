function LoadingSpinner({ label = 'Loading', light = true }) {
  return (
    <span className="inline-flex items-center gap-2" role="status" aria-label={label}>
      <span className={`size-4 animate-spin rounded-full border-2 ${light ? 'border-white/40 border-t-white' : 'border-[#e5dfd3] border-t-terracotta'}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}

export default LoadingSpinner

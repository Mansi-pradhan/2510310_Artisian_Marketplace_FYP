function Button({ children, className = '', variant = 'primary', ...props }) {
  const variantClasses = variant === 'secondary'
    ? 'border border-soft-line bg-white text-ink hover:bg-paper'
    : 'bg-terracotta text-white hover:bg-[#963a28]'

  return (
    <button
      className={`inline-flex min-h-10 items-center justify-center rounded px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button

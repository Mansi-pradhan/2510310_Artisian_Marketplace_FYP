function AuthInput({
  id,
  label,
  type = 'text',
  placeholder,
  error,
  showPassword,
  onTogglePassword,
  inputClassName = '',
  className = '',
  ...inputProps
}) {
  const inputType = type === 'password' && showPassword ? 'text' : type

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className="text-xs font-medium text-ink" htmlFor={id}>{label}</label>
      <div className="relative">
        <input
          className={`min-h-10 w-full rounded border bg-white px-3 text-sm text-ink placeholder:text-[#aaa79f] focus:border-[#b88472] focus:outline-none focus:ring-3 focus:ring-terracotta/10 ${error ? 'border-red-500' : 'border-[#e9e6df]'} ${type === 'password' ? 'pr-14' : ''} ${inputClassName}`}
          id={id}
          name={inputProps.name || id}
          type={inputType}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...inputProps}
        />
        {type === 'password' && (
          <button
            className="absolute inset-y-0 right-3 text-xs font-medium text-terracotta"
            type="button"
            onClick={onTogglePassword}
            aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-700" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

export default AuthInput

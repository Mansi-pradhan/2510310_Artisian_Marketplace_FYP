function validateEmail(email) {
  if (!email.trim()) return 'Enter your email address.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email address.'
  return ''
}

function validatePassword(password) {
  if (!password) return 'Enter your password.'
  if (password.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Z]/.test(password)) return 'Include at least one uppercase letter.'
  if (!/[a-z]/.test(password)) return 'Include at least one lowercase letter.'
  if (!/[0-9]/.test(password)) return 'Include at least one number.'
  if (!/[^A-Za-z0-9]/.test(password)) return 'Include at least one symbol.'
  return ''
}

function validateLogin(values) {
  return {
    email: validateEmail(values.email),
    password: validatePassword(values.password),
  }
}

function validateRegistration(values) {
  const passwordError = validatePassword(values.password)

  return {
    name: values.name.trim() ? '' : 'Enter your full name.',
    email: validateEmail(values.email),
    password: passwordError,
    confirmPassword: values.confirmPassword
      ? values.password === values.confirmPassword ? '' : 'Your passwords do not match.'
      : 'Confirm your password.',
  }
}

function hasErrors(errors) {
  return Object.values(errors).some(Boolean)
}

export { validateEmail, validateLogin, validatePassword, validateRegistration, hasErrors }

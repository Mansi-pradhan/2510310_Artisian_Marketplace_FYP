const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

async function apiRequest(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('The authentication API has not been configured yet.')
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    })
  } catch {
    throw new Error('Could not connect to the marketplace. Check that the backend is running and try again.')
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const validationMessages = data.errors?.map((error) => error.message).filter(Boolean)
    throw new Error(validationMessages?.join(' ') || data.message || 'The request could not be completed.')
  }

  return data
}

export { API_BASE_URL, apiRequest }

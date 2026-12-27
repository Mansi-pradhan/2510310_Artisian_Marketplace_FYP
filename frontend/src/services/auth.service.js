import { apiRequest } from './api.js'

function login({ email, password }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

function register({ name, email, password, role = 'buyer' }) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, role }),
  })
}

function verifyRegistration({ email, otp }) {
  return apiRequest('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  })
}

function resendRegistrationCode(email) {
  return apiRequest('/api/auth/resend-registration-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

function getCurrentUser(token) {
  return apiRequest('/api/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export const authService = { login, register, verifyRegistration, resendRegistrationCode, getCurrentUser }

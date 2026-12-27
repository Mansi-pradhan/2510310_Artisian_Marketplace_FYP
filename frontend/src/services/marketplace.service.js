import { apiRequest } from './api.js'

function withToken() {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token')
  if (!token) throw new Error('Please sign in to continue.')
  return { Authorization: `Bearer ${token}` }
}

function getProducts(params = {}) {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value))
  return apiRequest(`/api/products${query.size ? `?${query}` : ''}`)
}

function getSellerProducts() { return apiRequest('/api/products/mine', { headers: withToken() }) }
function createProduct(details) { return apiRequest('/api/products', { method: 'POST', headers: withToken(), body: JSON.stringify(details) }) }
function updateProduct(id, details) { return apiRequest(`/api/products/${id}`, { method: 'PATCH', headers: withToken(), body: JSON.stringify(details) }) }
function deleteProduct(id) { return apiRequest(`/api/products/${id}`, { method: 'DELETE', headers: withToken() }) }
function getProduct(id) { return apiRequest(`/api/products/${id}`) }
function getWorkshops() { return apiRequest('/api/workshops') }
function getMyWorkshops() { return apiRequest('/api/workshops/bookings/mine', { headers: withToken() }) }
function getSellerCourses() { return apiRequest('/api/workshops/mine', { headers: withToken() }) }
function createCourse(details) { return apiRequest('/api/workshops', { method: 'POST', headers: withToken(), body: JSON.stringify(details) }) }
function updateCourse(id, details) { return apiRequest(`/api/workshops/${id}`, { method: 'PATCH', headers: withToken(), body: JSON.stringify(details) }) }
function deleteCourse(id) { return apiRequest(`/api/workshops/${id}`, { method: 'DELETE', headers: withToken() }) }
function bookWorkshop(id) {
  return apiRequest(`/api/workshops/${id}/book`, { method: 'POST', headers: withToken() })
}
function getMyRequests() {
  return apiRequest('/api/custom-requests/mine', { headers: withToken() })
}
function getSellers() { return apiRequest('/api/sellers', { headers: withToken() }) }
function createRequest(details) {
  return apiRequest('/api/custom-requests', { method: 'POST', headers: withToken(), body: JSON.stringify(details) })
}
function sendRequestMessage(id, message) {
  return apiRequest(`/api/custom-requests/${id}/messages`, { method: 'POST', headers: withToken(), body: JSON.stringify({ message }) })
}
function getCart() { return apiRequest('/api/cart/mine', { headers: withToken() }) }
function addToCart(productId, quantity) {
  return apiRequest('/api/cart/items', { method: 'POST', headers: withToken(), body: JSON.stringify({ productId, quantity }) })
}
function getAdminOverview() { return apiRequest('/api/admin/overview', { headers: withToken() }) }
function updateUserRole(id, role) {
  return apiRequest(`/api/admin/users/${id}/role`, { method: 'PATCH', headers: withToken(), body: JSON.stringify({ role }) })
}

export const marketplaceService = { getProducts, getSellerProducts, createProduct, updateProduct, deleteProduct, getProduct, getWorkshops, getMyWorkshops, getSellerCourses, createCourse, updateCourse, deleteCourse, bookWorkshop, getMyRequests, getSellers, createRequest, sendRequestMessage, getCart, addToCart, getAdminOverview, updateUserRole }

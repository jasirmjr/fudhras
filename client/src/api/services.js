import { request, upload } from './client';

export const authApi = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    request('/auth/password', { method: 'POST', body: { currentPassword, newPassword } }),
};

export const publicApi = {
  home: () => request('/public/home'),
  videoPreview: (id) => request(`/public/videos/${id}`),
  institute: (code) => request(`/public/institutes/${encodeURIComponent(code)}`),
};

export const paymentApi = {
  createOrder: (data) => request('/payments/order', { method: 'POST', body: data }),
  verify: (data) => request('/payments/verify', { method: 'POST', body: data }),
};

export const libraryApi = {
  categories: () => request('/library/categories'),
  category: (slug) => request(`/library/categories/${slug}`),
  video: (id) => request(`/library/videos/${id}`),
  complete: (id) => request(`/library/videos/${id}/complete`, { method: 'POST' }),
  uncomplete: (id) => request(`/library/videos/${id}/complete`, { method: 'DELETE' }),
  myReview: () => request('/library/reviews/mine'),
  saveReview: (rating, comment) => request('/library/reviews', { method: 'POST', body: { rating, comment } }),
};

export const adminApi = {
  stats: () => request('/admin/stats'),

  users: (params = {}) => request(`/admin/users?${new URLSearchParams(params)}`),
  updateUser: (id, data) => request(`/admin/users/${id}`, { method: 'PATCH', body: data }),
  orders: () => request('/admin/orders'),

  categories: () => request('/admin/categories'),
  saveCategory: (id, formData, onProgress) =>
    upload(id ? `/admin/categories/${id}` : '/admin/categories', { method: id ? 'PUT' : 'POST', formData, onProgress }),
  deleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE' }),

  videos: (category = '') => request(`/admin/videos${category ? `?category=${category}` : ''}`),
  saveVideo: (id, formData, onProgress) =>
    upload(id ? `/admin/videos/${id}` : '/admin/videos', { method: id ? 'PUT' : 'POST', formData, onProgress }),
  deleteVideo: (id) => request(`/admin/videos/${id}`, { method: 'DELETE' }),

  institutes: () => request('/admin/institutes'),
  saveInstitute: (id, data) =>
    request(id ? `/admin/institutes/${id}` : '/admin/institutes', { method: id ? 'PUT' : 'POST', body: data }),
  deleteInstitute: (id) => request(`/admin/institutes/${id}`, { method: 'DELETE' }),

  reviews: () => request('/admin/reviews'),
  setReviewVisible: (id, isVisible) => request(`/admin/reviews/${id}`, { method: 'PATCH', body: { isVisible } }),
  deleteReview: (id) => request(`/admin/reviews/${id}`, { method: 'DELETE' }),

  settings: () => request('/admin/settings'),
  saveSettings: (data) => request('/admin/settings', { method: 'PUT', body: data }),
};

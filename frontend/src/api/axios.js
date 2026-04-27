import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const tokens = JSON.parse(localStorage.getItem('tokens') || '{}')
  if (tokens.access) config.headers.Authorization = `Bearer ${tokens.access}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      const tokens = JSON.parse(localStorage.getItem('tokens') || '{}')
      if (tokens.refresh) {
        try {
          const { data } = await axios.post('/api/auth/refresh/', { refresh: tokens.refresh })
          const updated = { ...tokens, access: data.access }
          localStorage.setItem('tokens', JSON.stringify(updated))
          original.headers.Authorization = `Bearer ${data.access}`
          return api(original)
        } catch {
          localStorage.removeItem('tokens')
          localStorage.removeItem('user')
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(err)
  }
)

export default api

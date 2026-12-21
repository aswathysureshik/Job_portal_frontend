
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  timeout: 10000,
})

// Public APIs that should never receive an access token
const publicEndpoints = [
  '/jobs/public/jobs/',
  '/jobs/public/categories/',
  '/jobs/public/industries/',
  '/jobs/public/locations/',
  '/jobs/public/jobs/',
]

function isPublicRequest(url = '') {
  return publicEndpoints.some(endpoint => url.includes(endpoint))
}

// Attach access token only to protected requests
api.interceptors.request.use(
  (config) => {
    const url = config.url || ''

    const isLoginRequest = url.includes('/accounts/login/')
    const isRefreshRequest = url.includes('/accounts/token/refresh/')
    const isPublic = isPublicRequest(url)

    if (isLoginRequest || isRefreshRequest || isPublic) {
      delete config.headers.Authorization
      return config
    }

    const accessToken =
      sessionStorage.getItem('access_token') ||
      localStorage.getItem('access_token')

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    } else if (config.data) {
      config.headers['Content-Type'] = 'application/json'
    }

    return config
  },
  error => Promise.reject(error)
)

let refreshing = null

async function refreshTokens(refreshToken) {
  const response = await axios.post(
    'http://127.0.0.1:8000/accounts/token/refresh/',
    { refresh: refreshToken }
  )

  const storage = sessionStorage.getItem('refresh_token')
    ? sessionStorage
    : localStorage

  storage.setItem('access_token', response.data.access)

  if (response.data.refresh) {
    storage.setItem('refresh_token', response.data.refresh)
  }

  return response.data.access
}

// Refresh expired access tokens for protected APIs
api.interceptors.response.use(
  response => response,

  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isPublicRequest(originalRequest.url) &&
      !originalRequest.url?.includes('/accounts/login/') &&
      !originalRequest.url?.includes('/accounts/token/refresh/')
    ) {
      originalRequest._retry = true

      const refreshToken =
        sessionStorage.getItem('refresh_token') ||
        localStorage.getItem('refresh_token')

      if (!refreshToken) {
        return Promise.reject(error)
      }

      try {
        refreshing = refreshing || refreshTokens(refreshToken).finally(() => {
          refreshing = null
        })

        const newAccessToken = await refreshing

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`

        return api(originalRequest)

      } catch (refreshError) {
        sessionStorage.clear()

        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')

        window.location.href = '/login'

        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default api

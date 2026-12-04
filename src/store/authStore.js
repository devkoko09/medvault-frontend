import { create } from 'zustand'
import { api } from '../api/client'

export const useAuth = create((set) => ({
  user: null,
  loading: true,
  loggingOut: false,

  // true until we've asked the server "is there a session?"

  // Called once when the app opens
  restore: async () => {
    try {
      const user = await api('/auth/me')
      set({ user, loading: false })
    } catch {
      set({ user: null, loading: false })
    }
  },

  login: async (email, password) => {
    const user = await api('/auth/login', { method: 'POST', body: { email, password } })
    set({ user })
    return user
  },

  logout: async () => {
    set({ loggingOut: true })
    try {
      // Show the message for at least 600ms, even if the server answers instantly
      await Promise.all([
        api('/auth/logout', { method: 'POST' }).catch(() => { }),
        new Promise((r) => setTimeout(r, 600)),
      ])
    } finally {
      set({ user: null, loggingOut: false })
    }
  },
}))
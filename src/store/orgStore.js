import { create } from 'zustand'
import { api } from '../api/client'

export const useOrg = create((set, get) => ({
  org: null,
  loading: true,
  error: '',

  load: async () => {
    try {
      const org = await api('/organisation/me')
      set({ org, loading: false, error: '' })
    } catch (err) {
      set({ loading: false, error: err.message })
    }
  },

  // Edit submission (FormData, because files can be replaced)
  resubmit: async (formData) => {
    await api('/organisation/me', { method: 'PATCH', body: formData })
    await get().load()
  },
}))
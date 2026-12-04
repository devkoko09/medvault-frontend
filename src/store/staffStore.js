import { create } from 'zustand'
import { api } from '../api/client'

export const useStaff = create((set, get) => ({
  staff: [],
  loading: true,
  error: '',

  load: async () => {
    try {
      const staff = await api('/staff')
      set({ staff, loading: false, error: '' })
    } catch (err) {
      set({ loading: false, error: err.message })
    }
  },

  add: async (body) => {
    await api('/staff', { method: 'POST', body })
    await get().load()
  },

  remove: async (id) => {
    await api(`/staff/${id}`, { method: 'DELETE' })
    await get().load()
  },

    unlock: async (id) => {
    await api(`/staff/${id}/unlock`, { method: 'POST' })
    await get().load()
  },
}))
import { create } from 'zustand'
import { api } from '../api/client'

export const useHolds = create((set, get) => ({
  // search
  results: [],
  searching: false,
  searched: false,
  searchError: '',

  // my holds
  holds: [],
  pendingCount: 0,
  status: '',
  pagination: { page: 1, pages: 1, total: 0 },
  loading: true,
  error: '',

  search: async (q) => {
    set({ searching: true, searchError: '' })
    try {
      const results = await api(`/holds/search?q=${encodeURIComponent(q)}`)
      set({ results, searching: false, searched: true })
    } catch (err) {
      set({ searching: false, searchError: err.message })
    }
  },

  // Returns { id, code, status }
  place: (body) => api('/holds', { method: 'POST', body }),

  loadHolds: async (patch = {}) => {
    const s = get()
    const next = { status: s.status, page: s.pagination.page, ...patch }
    set({ status: next.status, loading: true, error: '' })
    try {
      const q = new URLSearchParams({ page: next.page })
      if (next.status) q.set('status', next.status)
      const d = await api(`/holds?${q}`)
      set({ holds: d.holds, pendingCount: d.pendingCount, pagination: d.pagination, loading: false })
    } catch (err) {
      set({ loading: false, error: err.message })
    }
  },

  cancel: async (id) => {
    await api(`/holds/${id}/cancel`, { method: 'POST' })
    await get().loadHolds()
  },

    accept: async (id) => {
    await api(`/holds/${id}/accept`, { method: 'POST' })
    await get().loadHolds()
  },
  decline: async (id, note) => {
    await api(`/holds/${id}/decline`, { method: 'POST', body: { note } })
    await get().loadHolds()
  },
  collect: async (id, body) => {
    await api(`/holds/${id}/collect`, { method: 'POST', body })
    await get().loadHolds()
  },
}))
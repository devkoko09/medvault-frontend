import { create } from 'zustand'
import { api } from '../api/client'

export const useStock = create((set, get) => ({
  filter: 'all',
  search: '',
  page: 1,
  stats: { listed: 0, needConfirming: 0 },
  counts: { all: 0, in_stock: 0, low_stock: 0, out_of_stock: 0 },
  items: [],
  pagination: { page: 1, pages: 1, total: 0, limit: 8 },
  loading: true,
  error: '',

  // load({ filter: 'low_stock', page: 1 }) changes only what you pass
  load: async (patch = {}) => {
    const s = get()
    const next = { filter: s.filter, search: s.search, page: s.page, ...patch }
    set({ ...next, loading: true, error: '' })
    try {
      const q = new URLSearchParams({ filter: next.filter, search: next.search, page: next.page })
      const d = await api(`/stock?${q}`)
      set({ stats: d.stats, counts: d.counts, items: d.items, pagination: d.pagination, loading: false })
    } catch (err) {
      set({ loading: false, error: err.message })
    }
  },

  add: async (body) => {
    await api('/stock', { method: 'POST', body })
    await get().load({ page: 1 })
  },
  update: async (id, body) => {
    await api(`/stock/${id}`, { method: 'PATCH', body })
    await get().load()
  },
  remove: async (id) => {
    await api(`/stock/${id}`, { method: 'DELETE' })
    await get().load()
  },
  confirmAll: async () => {
    await api('/stock/confirm-all', { method: 'POST' })
    await get().load()
  },
}))
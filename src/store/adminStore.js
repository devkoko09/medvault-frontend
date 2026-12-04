import { create } from 'zustand'
import { api } from '../api/client'

export const useAdmin = create((set, get) => ({
  tab: 'under_review',
  counts: { under_review: 0, needs_info: 0, approved: 0, rejected: 0 },
  list: [],
  listLoading: true,
  selectedId: null,
  detail: null,
  detailLoading: false,
  error: '',

  loadList: async (tab = get().tab) => {
    set({ tab, listLoading: true, error: '' })
    try {
      const { counts, organisations } = await api(`/admin/organisations?status=${tab}`)
      set({ counts, list: organisations, listLoading: false })
    } catch (err) {
      set({ listLoading: false, error: err.message })
    }
  },

  select: async (id) => {
    set({ selectedId: id, detail: null, detailLoading: true })
    try {
      const detail = await api(`/admin/organisations/${id}`)
      if (get().selectedId === id) set({ detail, detailLoading: false })
    } catch (err) {
      set({ detailLoading: false, error: err.message })
    }
  },

  // action: 'approve' | 'reject' | 'request-info'
  review: async (action, body) => {
    const id = get().selectedId
    await api(`/admin/organisations/${id}/${action}`, { method: 'POST', body })
    set({ selectedId: null, detail: null })
    await get().loadList() // the item moves to another tab, so refresh counts and list
  },

    unlockAdmin: async (userId) => {
    await api(`/admin/users/${userId}/unlock`, { method: 'POST' })
    await get().select(get().selectedId) // reload the detail panel
  },
}))
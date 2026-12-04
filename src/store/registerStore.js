import { create } from 'zustand'

export const useRegister = create((set) => ({
  type: 'pharmacy', // 'pharmacy' | 'hospital'
  setType: (type) => set({ type }),
}))
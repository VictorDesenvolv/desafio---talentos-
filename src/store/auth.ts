import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Transaction } from '@/types'

interface AuthState {
  user: User | null
  token: string | null
  balance: number
  transactions: Transaction[]
  isAuthenticated: boolean
  login: (user: User, token: string, balance: number) => void
  logout: () => void
  setBalance: (balance: number) => void
  addTransaction: (transaction: Transaction) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      balance: 0,
      transactions: [],
      isAuthenticated: false,

      login: (user, token, balance) =>
        set({
          user,
          token,
          balance,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          user: null,
          token: null,
          balance: 0,
          transactions: [],
          isAuthenticated: false,
        }),

      setBalance: (balance) => set({ balance }),

      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [transaction, ...state.transactions],
        })),
    }),
    {
      name: 'onda-finance-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        balance: state.balance,
        transactions: state.transactions,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

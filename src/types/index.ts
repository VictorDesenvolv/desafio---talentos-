export interface User {
  id: string
  name: string
  email: string
  cpf: string
}

export interface Transaction {
  id: string
  description: string
  amount: number
  type: 'income' | 'expense' | 'transfer'
  date: string
  category: string
}

export interface TransferPayload {
  recipient: string
  cpf: string
  amount: number
  description: string
}

export interface LoginPayload {
  cpf: string
  password: string
}

export interface AuthResponse {
  user: User
  token: string
  balance: number
}

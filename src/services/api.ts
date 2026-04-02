import axios from 'axios'
import type { AuthResponse, LoginPayload, Transaction, TransferPayload } from '@/types'

const api = axios.create({
  baseURL: '/api',
  timeout: 5000,
})

// ── Mock data ──────────────────────────────────────────────

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    description: 'Salário',
    amount: 8500.0,
    type: 'income',
    date: '2026-03-28',
    category: 'Salário',
  },
  {
    id: '2',
    description: 'Supermercado Extra',
    amount: -342.87,
    type: 'expense',
    date: '2026-03-27',
    category: 'Alimentação',
  },
  {
    id: '3',
    description: 'Netflix',
    amount: -55.9,
    type: 'expense',
    date: '2026-03-26',
    category: 'Entretenimento',
  },
  {
    id: '4',
    description: 'Pix recebido - João',
    amount: 150.0,
    type: 'income',
    date: '2026-03-25',
    category: 'Transferência',
  },
  {
    id: '5',
    description: 'Uber',
    amount: -27.5,
    type: 'expense',
    date: '2026-03-25',
    category: 'Transporte',
  },
  {
    id: '6',
    description: 'iFood',
    amount: -68.9,
    type: 'expense',
    date: '2026-03-24',
    category: 'Alimentação',
  },
  {
    id: '7',
    description: 'Freelance - Design',
    amount: 2200.0,
    type: 'income',
    date: '2026-03-22',
    category: 'Renda Extra',
  },
  {
    id: '8',
    description: 'Conta de Luz',
    amount: -189.45,
    type: 'expense',
    date: '2026-03-20',
    category: 'Moradia',
  },
  {
    id: '9',
    description: 'Farmácia',
    amount: -45.0,
    type: 'expense',
    date: '2026-03-19',
    category: 'Saúde',
  },
  {
    id: '10',
    description: 'Transferência para Maria',
    amount: -500.0,
    type: 'transfer',
    date: '2026-03-18',
    category: 'Transferência',
  },
]

// ── Mock delay helper ──────────────────────────────────────

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const MOCK_AUTH_RESPONSE: AuthResponse = {
  user: {
    id: '1',
    name: 'Victor Silva',
    email: 'victor@ondafinance.com',
    cpf: '123.456.789-00',
  },
  token: 'mock-jwt-token-xyz',
  balance: 12420.38,
}

// ── Mock API functions ─────────────────────────────────────

export async function verifyCpfRequest(cpf: string) {
  await delay(500)

  if (cpf.replace(/\D/g, '') === '12345678900') {
    return MOCK_AUTH_RESPONSE.user
  }

  throw new Error('CPF não encontrado')
}

export async function loginRequest(payload: LoginPayload): Promise<AuthResponse> {
  await delay(800)

  // Mock: accept CPF 12345678900 with any password
  if (payload.cpf.replace(/\D/g, '') === '12345678900') {
    return MOCK_AUTH_RESPONSE
  }

  throw new Error('CPF ou senha inválidos')
}

export async function fetchTransactions(): Promise<Transaction[]> {
  await delay(600)
  return MOCK_TRANSACTIONS
}

export async function createTransfer(payload: TransferPayload): Promise<Transaction> {
  await delay(1000)

  if (payload.amount <= 0) {
    throw new Error('Valor deve ser maior que zero')
  }

  const newTransaction: Transaction = {
    id: String(Date.now()),
    description: `Transferência para ${payload.recipient}`,
    amount: -payload.amount,
    type: 'transfer',
    date: new Date().toISOString().split('T')[0]!,
    category: 'Transferência',
  }

  return newTransaction
}

export default api

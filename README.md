# 🌊 Onda Finance

Aplicação web simulando um app bancário moderno

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)

## Funcionalidades

- **Login com mock** — CPF `123.456.789-00` com qualquer senha (6+ caracteres)
- **Dashboard** — Saldo, receitas/despesas, lista de transações com toggle de visibilidade
- **Transferência** — Formulário com validação Zod, formatação de CPF e valores em BRL, resumo em tempo real
- **Persistência de sessão** — Zustand com persist (localStorage)
- **Testes** — Fluxo completo de login testado com Vitest + Testing Library

## Como rodar o projeto

```bash
# Clonar o repositório
git clone <repo-url>
cd onda-finance

# Instalar dependências
npm install

# Rodar em modo de desenvolvimento
npm run dev

# Build de produção
npm run build

# Rodar testes
npm test
```

### Credenciais de teste

| Campo | Valor |
|-------|-------|
| CPF   | `123.456.789-00` |
| Senha | qualquer (≥ 6 caracteres) |

## Decisões Técnicas

### Stack

| Tecnologia | Uso |
|-----------|-----|
| **React 19 + TypeScript** | UI reativa com tipagem forte |
| **Vite** | Build tool rápido com HMR instantâneo |
| **Tailwind CSS 4 + CVA** | Utility-first CSS com variantes de componentes organizadas |
| **shadcn/ui + Radix** | Componentes acessíveis e customizáveis (Button, Input, Card, Label, Avatar, Separator) |
| **React Router** | Roteamento SPA com layout aninhado e proteção de rotas |
| **TanStack React Query** | Gerenciamento de estado do servidor com cache e loading states |
| **Zustand** | Estado global leve com persist middleware para sessão |
| **React Hook Form + Zod** | Formulários performáticos com validação de schema |
| **Axios** | HTTP client (preparado para API real) |
| **Vitest + Testing Library** | Testes unitários e de integração rápidos |

### Arquitetura

```
src/
├── components/
│   ├── layout/         # AppLayout com sidebar responsiva
│   └── ui/             # Componentes base (Button, Card, Input, etc.)
├── lib/
│   ├── utils.ts        # cn() helper (clsx + tailwind-merge)
│   └── formatters.ts   # Formatação de moeda, CPF, datas
├── pages/              # LoginPage, DashboardPage, TransferPage
├── services/           # Mock API (Axios + delays simulados)
├── store/              # Zustand store (auth, balance, transactions)
├── test/               # Setup e testes
├── types/              # TypeScript interfaces
├── App.tsx             # Provider tree (QueryClient + Router)
├── main.tsx            # Entry point
└── router.tsx          # Definição de rotas
```

### Destaques de UX

- **Tema Nubank-like**: Paleta roxa escura com gradientes, glassmorphism e shadows
- **Responsividade**: Sidebar colapsável em mobile com overlay
- **Feedback visual**: Loading spinners, estados de erro, tela de sucesso na transferência
- **Acessibilidade**: Labels associados a inputs, componentes Radix com suporte a teclado
- **Formatação em tempo real**: CPF e valores monetários formatados durante digitação

## Segurança

### Proteção contra Engenharia Reversa

Em uma aplicação de produção, as seguintes medidas seriam implementadas:

1. **Ofuscação de código** — Uso de ferramentas como Terser (já incluso no Vite) com configurações avançadas de mangling para dificultar a leitura do bundle final.

2. **Code splitting** — Divisão do código em chunks menores com nomes aleatórios, dificultando a reconstrução da lógica completa.

3. **Variáveis de ambiente** — Todas as chaves sensíveis (API keys, endpoints) seriam mantidas no backend, nunca expostas no client-side bundle.

4. **Source maps desabilitados em produção** — Não publicar source maps (.map files) para impedir a reconstrução do código original.

5. **Certificate pinning** — Em apps mobile/PWA, fixar o certificado SSL para evitar ataques man-in-the-middle.

6. **WebAssembly** — Lógica crítica de segurança (criptografia, validação) poderia ser compilada para WASM, dificultando engenharia reversa.

### Proteção contra Vazamento de Dados

1. **HTTPS obrigatório** — Toda comunicação via TLS, com HSTS habilitado.

2. **Tokens JWT com curta validade** — Access tokens com expiração de 15 minutos, refresh tokens httpOnly e secure.

3. **Sanitização de inputs** — Toda entrada de usuário seria sanitizada tanto no client quanto no server para prevenir XSS e SQL Injection.

4. **Content Security Policy (CSP)** — Headers HTTP restritivos para prevenir execução de scripts não autorizados.

5. **Rate limiting** — Proteção contra brute force no login e nas APIs.

6. **Dados sensíveis** — CPFs e dados financeiros seriam criptografados at-rest (AES-256) e em trânsito (TLS 1.3).

7. **Logs e auditoria** — Registro de todas as operações financeiras com trilha de auditoria imutável.

8. **Zustand/localStorage** — Em produção, dados sensíveis no store seriam criptografados ou movidos para memória não persistente (sessionStorage) com expiração.

9. **CORS restritivo** — Apenas domínios autorizados podem acessar a API.

10. **Proteção CSRF** — Tokens CSRF em todas as requisições que modificam estado.

## fim
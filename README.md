# MB Finance

Aplicação web simulando um app bancário, com foco em organização, UX e boas práticas.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)

## Como rodar o projeto

```bash
git clone <repo-url>
cd onda-finance
npm install
npm run dev
```

Outros comandos:

```bash
npm run build     # Build de produção
npm run preview   # Preview do build
npm test          # Rodar testes
npm run test:watch # Testes em modo watch
```

### Credenciais de teste

| Campo | Valor |
|-------|-------|
| CPF   | `123.456.789-00` |
| Senha | qualquer (≥ 6 caracteres) |

## Funcionalidades

- **Login (mock)** — Fluxo em duas etapas: verificação de CPF e depois senha. Persistência de sessão via Zustand + localStorage.
- **Dashboard** — Exibição de saldo com toggle de visibilidade, ações rápidas (Pix, Pagar, Transferir, Depositar, Recarga), cartão de crédito com fatura e limite, lista de transações mock e carrossel de banners.
- **Transferência** — Formulário com validação em tempo real (Zod), formatação automática de CPF e valores BRL, resumo da operação e atualização imediata do saldo em tela.
- **Testes** — Fluxo completo de login testado (7 testes cobrindo renderização, validação, formatação de CPF, navegação entre etapas, login com sucesso, erro de CPF e toggle de senha).

## Decisões técnicas

### Stack

| Tecnologia | Justificativa |
|-----------|---------------|
| **React 19 + TypeScript** | Componentes reativos com tipagem estática para prevenir erros em tempo de desenvolvimento. |
| **Vite 8** | Build tool com HMR instantâneo, sem transpilação desnecessária em dev. |
| **Tailwind CSS 4 + CVA** | Utility-first CSS com variantes de componentes tipadas (Button, Card). Permite consistência visual sem classes customizadas espalhadas. |
| **shadcn/ui + Radix** | Componentes acessíveis por padrão (suporte a teclado, ARIA) e totalmente customizáveis. Usados: Button, Input, Card, Label, Avatar, Separator. |
| **React Router 7** | Roteamento SPA com layout aninhado (`AppLayout` wrapping Dashboard e Transfer) e proteção de rotas via `<Navigate>`. |
| **TanStack React Query** | Gerenciamento de estado do servidor com cache automático, loading states e staleTime configurado. Usado para buscar transações. |
| **Zustand** | Estado global leve com middleware `persist` para manter sessão entre reloads. Armazena user, token, balance e transactions. |
| **React Hook Form + Zod** | Formulários performáticos (sem re-render a cada keystroke) com validação declarativa via schema. Usado no login e na transferência. |
| **Axios** | HTTP client com interceptors e configuração base. Preparado para substituir os mocks por chamadas reais sem mudança de interface. |
| **Vitest + Testing Library** | Framework de testes integrado ao Vite (mesma pipeline de transformação). Testing Library para testes centrados no usuário. |

### Arquitetura

```
src/
├── components/
│   ├── layout/         # PhoneShell, AppLayout
│   └── ui/             # Button, Card, Input, Label, Avatar, Separator (shadcn/ui + CVA)
├── lib/
│   ├── utils.ts        # cn() — clsx + tailwind-merge
│   └── formatters.ts   # Formatação de moeda (BRL), CPF, datas
├── pages/              # LoginPage, DashboardPage, TransferPage
├── services/           # API mock (Axios instance + delays simulados)
├── store/              # Zustand store (auth, balance, transactions)
├── test/               # Testes de integração (login flow)
├── types/              # Interfaces TypeScript (User, Transaction, etc.)
├── App.tsx             # Provider tree (QueryClient + Router)
├── main.tsx            # Entry point
└── router.tsx          # Definição de rotas
```

### Decisões de UX

- **Layout mobile-first**: No desktop, o conteúdo é renderizado dentro de um container com dimensões de celular (430×860) centralizado na tela. No mobile, o conteúdo ocupa a viewport inteira.
- **Feedback visual**: Loading spinners durante requisições, estados de erro com destaque vermelho, tela de sucesso após transferência.
- **Formatação em tempo real**: CPF e valores monetários são formatados durante a digitação, sem necessidade de blur.
- **Acessibilidade**: Labels associados via `htmlFor`, componentes Radix com suporte nativo a teclado e screen readers.

## Segurança

> As medidas abaixo descrevem como o aplicativo seria protegido em produção. Não foram implementadas neste escopo de demonstração.

### Proteção contra Engenharia Reversa

1. **Ofuscação de código** — Terser (incluso no Vite) com configurações avançadas de mangling para dificultar a leitura do bundle final.
2. **Code splitting** — Divisão do código em chunks menores com nomes hash, dificultando a reconstrução da lógica completa.
3. **Variáveis de ambiente no backend** — Chaves sensíveis (API keys, endpoints internos) nunca expostas no client-side bundle.
4. **Source maps desabilitados em produção** — Não publicar arquivos `.map` para impedir a reconstrução do código original.
5. **Certificate pinning** — Em apps mobile/PWA, fixar o certificado SSL para evitar ataques man-in-the-middle.
6. **WebAssembly** — Lógica crítica de segurança (criptografia, validação) compilada para WASM, dificultando análise estática.

### Proteção contra Vazamento de Dados

1. **HTTPS obrigatório** — Toda comunicação via TLS 1.3, com HSTS habilitado.
2. **Tokens JWT com curta validade** — Access tokens com expiração de 15 minutos, refresh tokens httpOnly e secure.
3. **Sanitização de inputs** — Toda entrada de usuário sanitizada tanto no client quanto no server para prevenir XSS e SQL Injection.
4. **Content Security Policy (CSP)** — Headers HTTP restritivos para prevenir execução de scripts não autorizados.
5. **Rate limiting** — Proteção contra brute force no login e nas APIs.
6. **Criptografia de dados sensíveis** — CPFs e dados financeiros criptografados at-rest (AES-256) e em trânsito (TLS 1.3).
7. **Logs e auditoria** — Registro de todas as operações financeiras com trilha de auditoria imutável.
8. **Armazenamento local** — Em produção, dados sensíveis no store seriam criptografados ou movidos para sessionStorage com expiração.
9. **CORS restritivo** — Apenas domínios autorizados podem acessar a API.
10. **Proteção CSRF** — Tokens CSRF em todas as requisições que modificam estado.

## Melhorias futuras

- **Autenticação real** — Integrar com backend para login via JWT com refresh token rotation.
- **Biometria / 2FA** — Adicionar autenticação por biometria (WebAuthn) ou segundo fator via TOTP.
- **Pix** — Implementar fluxo de Pix com QR Code (leitura e geração).
- **Notificações push** — Alertas de transações em tempo real via WebSocket.
- **Modo offline** — Service Worker com cache de transações recentes para consulta sem conexão.
- **Gráficos** — Dashboard com gráficos de gastos por categoria (recharts ou visx).
- **Tema escuro** — Alternar entre tema claro e escuro com persistência de preferência.
- **Internacionalização** — Suporte a múltiplos idiomas com i18next.
- **E2E tests** — Testes end-to-end com Playwright cobrindo fluxos críticos (login → transferência → logout).
- **CI/CD** — Pipeline automatizado com lint, type-check, testes e deploy via GitHub Actions.

## Link público da aplicação

-  **Deply Vercell** — https://desafio-talentos.vercel.app/login
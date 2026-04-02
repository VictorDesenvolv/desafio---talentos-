import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth";
import { fetchTransactions } from "@/services/api";
import { formatCurrency, formatDate } from "@/lib/formatters";
import {
  ChevronRight,
  CreditCard,
  Barcode,
  QrCode,
  Smartphone,
  Loader2,
  Landmark,
  ArrowLeftRight,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Transaction } from "@/types";

function QuickActionButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 min-w-[72px] group"
    >
      <div className="w-[56px] h-[56px] rounded-full bg-nu-bg-surface flex items-center justify-center group-hover:bg-nu-border transition-colors">
        <Icon className="w-5 h-5 text-nu-text" />
      </div>
      <span className="text-xs text-nu-text text-center leading-tight">
        {label}
      </span>
    </button>
  );
}

function TransactionItem({ transaction }: { transaction: Transaction }) {
  const color = transaction.amount >= 0 ? "text-nu-green" : "text-nu-text";

  return (
    <div className="flex items-center gap-3 py-3.5">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-nu-text truncate">
          {transaction.description}
        </p>
        <p className="text-xs text-nu-text-secondary mt-0.5">
          {formatDate(transaction.date)}
        </p>
      </div>
      <span className={`text-sm font-medium whitespace-nowrap ${color}`}>
        {transaction.amount >= 0 ? "+ " : "- "}
        {formatCurrency(Math.abs(transaction.amount))}
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const { balance, transactions: storeTransactions } = useAuthStore();
  const [balanceVisible, setBalanceVisible] = useState(true);
  const navigate = useNavigate();

  const { data: apiTransactions, isLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: fetchTransactions,
  });

  const allTransactions = [
    ...storeTransactions,
    ...(apiTransactions ?? []),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="pb-20">
      {/* ─── Conta Section ─── */}
      <section className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-nu-text">Conta</h2>
          <ChevronRight className="w-5 h-5 text-nu-text-muted" />
        </div>

        <button
          onClick={() => setBalanceVisible(!balanceVisible)}
          className="mb-5 text-left"
        >
          {balanceVisible ? (
            <p className="text-[26px] font-bold text-nu-text tracking-tight">
              {formatCurrency(balance)}
            </p>
          ) : (
            <div className="h-8 w-36 bg-nu-bg-surface rounded-md" />
          )}
        </button>

        {/* Quick Actions - Nubank style horizontal scroll */}
        <div
          className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1"
          style={{ scrollbarWidth: "none" }}
        >
          <QuickActionButton icon={QrCode} label="Área Pix" />
          <QuickActionButton icon={Barcode} label="Pagar" />
          <QuickActionButton
            icon={ArrowLeftRight}
            label="Transferir"
            onClick={() => navigate("/transfer")}
          />
          <QuickActionButton icon={Landmark} label="Depositar" />
          <QuickActionButton icon={Smartphone} label="Recarga de celular" />
        </div>
      </section>

      <div className="h-[1px] bg-nu-border mx-5" />

      {/* ─── Meus Cartões ─── */}
      <section className="px-5 py-4">
        <button className="flex items-center gap-2 w-full text-left">
          <CreditCard className="w-4 h-4 text-nu-text-secondary" />
          <span className="text-sm font-medium text-nu-text">Meus Cartões</span>
          <ChevronRight className="w-4 h-4 text-nu-text-muted ml-auto" />
        </button>
      </section>

      <div className="h-[1px] bg-nu-border mx-5" />

      {/* ─── Banners Carousel ─── */}
      <section className="py-4">
        <div
          className="flex gap-3 overflow-x-auto px-5 pb-2"
          style={{ scrollbarWidth: "none" }}
        >
          <div className="min-w-[260px] bg-nu-bg-surface rounded-xl p-4 shrink-0">
            <p className="text-sm text-nu-text">
              Seu{" "}
              <span className="text-nu-purple font-medium">
                informe de rendimentos
              </span>{" "}
              2025 já está disponível!
            </p>
          </div>
          <div className="min-w-[260px] bg-nu-bg-surface rounded-xl p-4 shrink-0">
            <p className="text-sm text-nu-text">
              O{" "}
              <span className="text-nu-purple font-medium">
                Débito automático
              </span>{" "}
              já está disponível!
            </p>
          </div>
        </div>
      </section>

      <div className="h-[1px] bg-nu-border mx-5" />

      {/* ─── Cartão de Crédito Section ─── */}
      <section className="px-5 py-5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-nu-text-secondary" />
            <h2 className="text-lg font-semibold text-nu-text">
              Cartão de crédito
            </h2>
          </div>
          <ChevronRight className="w-5 h-5 text-nu-text-muted" />
        </div>
        <p className="text-sm text-nu-text-secondary mb-1">Fatura atual</p>
        <p className="text-[22px] font-bold text-nu-text">
          {balanceVisible ? formatCurrency(430.0) : "••••••"}
        </p>
        <p className="text-xs text-nu-text-muted mt-1">
          Limite disponível de{" "}
          <span className="text-nu-green font-medium">R$ 3.000,00</span>
        </p>
      </section>

      <div className="h-[1px] bg-nu-border mx-5" />

      {/* ─── Últimas Transações ─── */}
      <section className="px-5 py-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-nu-text">
            Últimas transações
          </h2>
          <ChevronRight className="w-5 h-5 text-nu-text-muted" />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-nu-purple" />
          </div>
        ) : allTransactions.length === 0 ? (
          <p className="text-center text-nu-text-muted py-8 text-sm">
            Nenhuma transação encontrada
          </p>
        ) : (
          <div className="divide-y divide-nu-border-light">
            {allTransactions.slice(0, 8).map((t) => (
              <TransactionItem key={t.id} transaction={t} />
            ))}
          </div>
        )}
      </section>

      <div className="h-[1px] bg-nu-border mx-5" />

      {/* ─── Descubra mais ─── */}
      <section className="py-5">
        <h2 className="text-lg font-semibold text-nu-text px-5 mb-4">
          Descubra mais
        </h2>
        <div
          className="flex gap-3 overflow-x-auto px-5 pb-2"
          style={{ scrollbarWidth: "none" }}
        >
          <div className="min-w-[260px] bg-nu-bg-surface rounded-xl overflow-hidden shrink-0">
            <div className="h-32 bg-gradient-to-br from-nu-purple to-nu-purple-dark flex items-center justify-center">
              <Landmark className="w-10 h-10 text-white/80" />
            </div>
            <div className="p-4">
              <p className="text-sm font-semibold text-nu-text mb-1">
                Portabilidade de salário
              </p>
              <p className="text-xs text-nu-text-secondary mb-3">
                Sua liberdade financeira começa com você escolhendo...
              </p>
              <button className="bg-nu-purple text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-nu-purple-dark transition-colors">
                Conhecer
              </button>
            </div>
          </div>
          <div className="min-w-[260px] bg-nu-bg-surface rounded-xl overflow-hidden shrink-0">
            <div className="h-32 bg-gradient-to-br from-nu-purple-dark to-nu-purple flex items-center justify-center">
              <CreditCard className="w-10 h-10 text-white/80" />
            </div>
            <div className="p-4">
              <p className="text-sm font-semibold text-nu-text mb-1">
                Seguro de vida
              </p>
              <p className="text-xs text-nu-text-secondary mb-3">
                Proteja quem você ama com um seguro simples...
              </p>
              <button className="bg-nu-purple text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-nu-purple-dark transition-colors">
                Conhecer
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="h-8" />
    </div>
  );
}

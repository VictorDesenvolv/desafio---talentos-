import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth";
import { createTransfer } from "@/services/api";
import { formatCPF, formatCurrency } from "@/lib/formatters";
import { Loader2, CheckCircle2, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const transferSchema = z.object({
  recipient: z.string().min(2, "Nome é obrigatório"),
  cpf: z
    .string()
    .min(14, "CPF inválido")
    .regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, "Formato de CPF inválido"),
  amount: z
    .string()
    .min(1, "Valor é obrigatório")
    .refine(
      (val) => {
        const num = parseFloat(val.replace(/\./g, "").replace(",", "."));
        return !isNaN(num) && num > 0;
      },
      { message: "Valor deve ser maior que zero" },
    ),
  description: z.string().optional(),
});

type TransferForm = z.infer<typeof transferSchema>;

function parseBRLAmount(value: string): number {
  return parseFloat(value.replace(/\./g, "").replace(",", "."));
}

function formatInputCurrency(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  const num = parseInt(digits, 10) / 100;
  return num.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function TransferPage() {
  const { balance, setBalance, addTransaction } = useAuthStore();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [transferredAmount, setTransferredAmount] = useState(0);
  const [transferredTo, setTransferredTo] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<TransferForm>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      recipient: "",
      cpf: "",
      amount: "",
      description: "",
    },
  });

  const amountValue = watch("amount");
  const parsedAmount = amountValue ? parseBRLAmount(amountValue) : 0;

  const mutation = useMutation({
    mutationFn: createTransfer,
    onSuccess: (transaction) => {
      const amount = Math.abs(transaction.amount);
      setBalance(balance - amount);
      addTransaction(transaction);
      setTransferredAmount(amount);
      setTransferredTo(
        transaction.description.replace("Transferência para ", ""),
      );
      setSuccess(true);
      reset();
    },
  });

  const onSubmit = (data: TransferForm) => {
    const amount = parseBRLAmount(data.amount);
    if (amount > balance) return;
    mutation.mutate({
      recipient: data.recipient,
      cpf: data.cpf,
      amount,
      description: data.description ?? "",
    });
  };

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-5">
        <div className="text-center space-y-6 max-w-sm">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-50 rounded-full">
            <CheckCircle2 className="w-10 h-10 text-nu-green" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-nu-text mb-2">
              Transferência realizada!
            </h2>
            <p className="text-nu-text-secondary">
              Você transferiu{" "}
              <span className="text-nu-green font-semibold">
                {formatCurrency(transferredAmount)}
              </span>{" "}
              para{" "}
              <span className="font-semibold text-nu-text">
                {transferredTo}
              </span>
            </p>
          </div>
          <div className="space-y-3">
            <button
              onClick={() => setSuccess(false)}
              className="w-full h-12 bg-nu-purple text-white font-semibold rounded-lg hover:bg-nu-purple-dark transition-colors"
            >
              Nova transferência
            </button>
            <button
              onClick={() => navigate("/")}
              className="w-full h-12 border border-nu-border text-nu-text font-semibold rounded-lg hover:bg-nu-bg-surface transition-colors"
            >
              Voltar ao início
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-nu-border">
        <button
          onClick={() => navigate("/")}
          className="w-10 h-10 rounded-full hover:bg-nu-bg-surface flex items-center justify-center transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-nu-text" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-nu-text">Transferir</h2>
          <p className="text-xs text-nu-text-secondary">
            Saldo disponível:{" "}
            <span className="text-nu-green font-medium">
              {formatCurrency(balance)}
            </span>
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="px-5 pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Recipient */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-nu-text-secondary">
              Nome do destinatário
            </label>
            <input
              placeholder="Ex: Maria Silva"
              className="w-full h-12 px-4 rounded-lg border border-nu-border bg-white text-nu-text placeholder:text-nu-text-muted focus:outline-none focus:ring-2 focus:ring-nu-purple focus:border-nu-purple transition-all"
              {...register("recipient")}
              autoComplete="off"
            />
            {errors.recipient && (
              <p className="text-xs text-nu-red font-medium">
                {errors.recipient.message}
              </p>
            )}
          </div>

          {/* CPF */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-nu-text-secondary">
              CPF do destinatário
            </label>
            <input
              placeholder="000.000.000-00"
              className="w-full h-12 px-4 rounded-lg border border-nu-border bg-white text-nu-text placeholder:text-nu-text-muted focus:outline-none focus:ring-2 focus:ring-nu-purple focus:border-nu-purple transition-all"
              {...register("cpf")}
              onChange={(e) => {
                const formatted = formatCPF(e.target.value);
                setValue("cpf", formatted, { shouldValidate: true });
              }}
              maxLength={14}
              autoComplete="off"
              inputMode="numeric"
            />
            {errors.cpf && (
              <p className="text-xs text-nu-red font-medium">
                {errors.cpf.message}
              </p>
            )}
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-nu-text-secondary">
              Valor
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-nu-text-secondary font-medium">
                R$
              </span>
              <input
                placeholder="0,00"
                className="w-full h-12 pl-12 pr-4 rounded-lg border border-nu-border bg-white text-nu-text text-lg font-bold placeholder:text-nu-text-muted placeholder:font-normal placeholder:text-base focus:outline-none focus:ring-2 focus:ring-nu-purple focus:border-nu-purple transition-all"
                {...register("amount")}
                onChange={(e) => {
                  const formatted = formatInputCurrency(e.target.value);
                  setValue("amount", formatted, { shouldValidate: true });
                }}
                autoComplete="off"
                inputMode="numeric"
              />
            </div>
            {errors.amount && (
              <p className="text-xs text-nu-red font-medium">
                {errors.amount.message}
              </p>
            )}
            {parsedAmount > balance && (
              <p className="text-xs text-nu-red font-medium">
                Saldo insuficiente
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-nu-text-secondary">
              Descrição (opcional)
            </label>
            <input
              placeholder="Ex: Aluguel, presente..."
              className="w-full h-12 px-4 rounded-lg border border-nu-border bg-white text-nu-text placeholder:text-nu-text-muted focus:outline-none focus:ring-2 focus:ring-nu-purple focus:border-nu-purple transition-all"
              {...register("description")}
              autoComplete="off"
            />
          </div>

          {/* Summary */}
          {parsedAmount > 0 && (
            <div className="bg-nu-bg-surface rounded-xl p-4 space-y-2">
              <p className="text-[11px] text-nu-text-secondary uppercase tracking-wider font-semibold">
                Resumo da transferência
              </p>
              <div className="flex justify-between text-sm">
                <span className="text-nu-text-secondary">Valor</span>
                <span className="font-semibold text-nu-text">
                  {formatCurrency(parsedAmount)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-nu-text-secondary">Saldo após</span>
                <span
                  className={`font-semibold ${
                    balance - parsedAmount >= 0
                      ? "text-nu-green"
                      : "text-nu-red"
                  }`}
                >
                  {formatCurrency(balance - parsedAmount)}
                </span>
              </div>
            </div>
          )}

          {/* Error */}
          {mutation.isError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-100">
              <p className="text-sm text-nu-red font-medium">
                {mutation.error instanceof Error
                  ? mutation.error.message
                  : "Erro ao realizar transferência"}
              </p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={
              mutation.isPending || parsedAmount > balance || parsedAmount <= 0
            }
            className="w-full h-12 bg-nu-purple text-white font-semibold rounded-lg hover:bg-nu-purple-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Transferindo...
              </>
            ) : (
              "Confirmar transferência"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

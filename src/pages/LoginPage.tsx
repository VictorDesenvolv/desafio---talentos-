import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth";
import { loginRequest, verifyCpfRequest } from "@/services/api";
import { formatCPF } from "@/lib/formatters";
import PhoneShell from "@/components/layout/PhoneShell";
import { Loader2, Eye, EyeOff, ChevronLeft, UserRound } from "lucide-react";
import { useState } from "react";

const loginSchema = z.object({
  cpf: z
    .string()
    .min(14, "CPF inválido")
    .regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, "Formato de CPF inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<"cpf" | "password">("cpf");
  const [verifiedName, setVerifiedName] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      cpf: "",
      password: "",
    },
  });

  const cpfValue = getValues("cpf");

  const verifyMutation = useMutation({
    mutationFn: verifyCpfRequest,
    onSuccess: (user) => {
      setVerifiedName(user.name);
      setStep("password");
    },
  });

  const mutation = useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      login(data.user, data.token, data.balance);
      navigate("/");
    },
  });

  const handleCpfContinue = async () => {
    const isValid = await trigger("cpf");
    if (!isValid) {
      return;
    }
    verifyMutation.mutate(getValues("cpf"));
  };

  const onSubmit = (data: LoginForm) => {
    mutation.mutate(data);
  };

  return (
    <PhoneShell>
      <div
        className="flex flex-col bg-nu-purple md:h-full"
        style={{ minHeight: "100dvh" }}
      >
        {/* Purple header with logo */}
        <div className="flex flex-col items-center px-6 pb-10 pt-14 md:pt-16">
          <span className="text-[42px] font-black leading-none tracking-tight text-white">
            nu
          </span>
        </div>

        {/* White content area */}
        <div className="flex flex-1 flex-col rounded-t-[32px] bg-white px-6 pb-6 pt-8">
          {step === "cpf" ? (
            <div className="flex flex-1 flex-col">
              <p className="text-[11px] font-bold uppercase tracking-widest text-nu-purple">
                Etapa 1 de 2
              </p>
              <h2 className="mt-2 text-[22px] font-bold leading-tight text-nu-text">
                Qual é o seu CPF?
              </h2>
              <p className="mt-1 text-[13px] leading-snug text-nu-text-secondary">
                Informe o CPF vinculado à sua conta.
              </p>

              <div className="mt-6 space-y-1">
                <label
                  htmlFor="cpf"
                  className="text-[13px] font-medium text-nu-text-secondary"
                >
                  CPF
                </label>
                <input
                  id="cpf"
                  placeholder="000.000.000-00"
                  className="h-[52px] w-full rounded-xl border border-nu-border bg-nu-bg-surface px-4 text-[17px] text-nu-text transition-all placeholder:text-nu-text-muted focus:border-nu-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-nu-purple/20"
                  {...register("cpf")}
                  onChange={(e) => {
                    if (verifyMutation.isError) {
                      verifyMutation.reset();
                    }
                    const formatted = formatCPF(e.target.value);
                    setValue("cpf", formatted, { shouldValidate: true });
                  }}
                  maxLength={14}
                  autoComplete="off"
                  inputMode="numeric"
                />
                {errors.cpf && (
                  <p className="pt-1 text-xs font-medium text-nu-red">
                    {errors.cpf.message}
                  </p>
                )}
              </div>

              {verifyMutation.isError && (
                <div className="mt-4 rounded-xl bg-red-50 px-4 py-3">
                  <p className="text-[13px] font-medium text-nu-red">
                    {verifyMutation.error instanceof Error
                      ? verifyMutation.error.message
                      : "Não foi possível validar o CPF"}
                  </p>
                </div>
              )}

              <div className="mt-auto flex flex-col gap-3 pt-8">
                <button
                  type="button"
                  onClick={handleCpfContinue}
                  disabled={verifyMutation.isPending}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-nu-purple text-[15px] font-semibold text-white transition-colors hover:bg-nu-purple-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {verifyMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Continuar"
                  )}
                </button>

                <button
                  type="button"
                  className="h-12 w-full rounded-xl text-[15px] font-semibold text-nu-purple transition-colors hover:bg-nu-purple-bg active:scale-[0.98]"
                >
                  Criar conta
                </button>
              </div>

              <p className="mt-4 text-center text-[11px] text-nu-text-muted">
                Ambiente seguro e criptografado
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-1 flex-col"
            >
              <div className="mb-1 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    mutation.reset();
                    setStep("cpf");
                    setValue("password", "", { shouldValidate: false });
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-nu-text-secondary transition-colors hover:bg-nu-bg-surface"
                  aria-label="Voltar para CPF"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <p className="text-[11px] font-bold uppercase tracking-widest text-nu-purple">
                  Etapa 2 de 2
                </p>
              </div>

              <h2 className="text-[22px] font-bold leading-tight text-nu-text">
                Agora, sua senha
              </h2>

              <div className="mt-5 flex items-center gap-3 rounded-xl bg-nu-bg-surface px-4 py-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-nu-purple text-white">
                  <UserRound className="h-[18px] w-[18px]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-nu-text">
                    {verifiedName}
                  </p>
                  <p className="text-[12px] text-nu-text-secondary">
                    {cpfValue}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-1">
                <label
                  htmlFor="password"
                  className="text-[13px] font-medium text-nu-text-secondary"
                >
                  Senha
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Digite sua senha"
                    className="h-[52px] w-full rounded-xl border border-nu-border bg-nu-bg-surface px-4 pr-12 text-[17px] text-nu-text transition-all placeholder:text-nu-text-muted focus:border-nu-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-nu-purple/20"
                    {...register("password")}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-nu-text-muted transition-colors hover:text-nu-text"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Ocultar senha" : "Mostrar senha"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="pt-1 text-xs font-medium text-nu-red">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="button"
                className="mt-3 self-start text-[13px] font-semibold text-nu-purple hover:underline"
              >
                Esqueci minha senha
              </button>

              {mutation.isError && (
                <div className="mt-4 rounded-xl bg-red-50 px-4 py-3">
                  <p className="text-[13px] font-medium text-nu-red">
                    {mutation.error instanceof Error
                      ? mutation.error.message
                      : "Erro ao fazer login"}
                  </p>
                </div>
              )}

              <div className="mt-auto pt-8">
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-nu-purple text-[15px] font-semibold text-white transition-colors hover:bg-nu-purple-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Entrando...
                    </>
                  ) : (
                    "Entrar"
                  )}
                </button>
              </div>

              <p className="mt-4 text-center text-[11px] text-nu-text-muted">
                Ambiente seguro e criptografado
              </p>
            </form>
          )}
        </div>
      </div>
    </PhoneShell>
  );
}

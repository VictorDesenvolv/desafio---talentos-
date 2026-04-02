import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/auth";
import {
  Home,
  ArrowLeftRight,
  LogOut,
  User,
  HelpCircle,
  Mail,
  Eye,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import PhoneShell from "@/components/layout/PhoneShell";

export default function AppLayout() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const firstName = user?.name?.split(" ")[0];

  return (
    <PhoneShell>
      <div className="relative flex min-h-screen flex-col bg-white md:min-h-full md:h-full">
        <header className="bg-nu-purple text-white px-5 pt-4 pb-5 md:pt-10">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-10 h-10 rounded-full bg-nu-purple-dark/50 flex items-center justify-center hover:bg-nu-purple-dark transition-colors"
            >
              <User className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-4">
              <button className="hover:opacity-80 transition-opacity">
                <Eye className="w-5 h-5" />
              </button>
              <button className="hover:opacity-80 transition-opacity">
                <HelpCircle className="w-5 h-5" />
              </button>
              <button className="hover:opacity-80 transition-opacity">
                <Mail className="w-5 h-5" />
              </button>
            </div>
          </div>
          <p className="text-base font-medium">Olá, {firstName}</p>
        </header>

        {menuOpen && (
          <>
            <div
              className="absolute inset-0 z-40 bg-black/10"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute left-4 right-4 top-[4.5rem] z-50 overflow-hidden rounded-2xl border border-nu-border bg-white shadow-xl md:top-24">
              <div className="p-4 border-b border-nu-border">
                <p className="font-semibold text-nu-text">{user?.name}</p>
                <p className="text-sm text-nu-text-secondary">{user?.email}</p>
              </div>
              <nav className="py-1">
                <Link
                  to="/"
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                    location.pathname === "/"
                      ? "text-nu-purple font-semibold bg-nu-purple-bg"
                      : "text-nu-text hover:bg-nu-bg-surface"
                  }`}
                >
                  <Home className="w-5 h-5" />
                  Início
                </Link>
                <Link
                  to="/transfer"
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                    location.pathname === "/transfer"
                      ? "text-nu-purple font-semibold bg-nu-purple-bg"
                      : "text-nu-text hover:bg-nu-bg-surface"
                  }`}
                >
                  <ArrowLeftRight className="w-5 h-5" />
                  Transferir
                </Link>
              </nav>
              <div className="border-t border-nu-border">
                <button
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 text-sm text-nu-red hover:bg-red-50 w-full transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  Sair da conta
                </button>
              </div>
            </div>
          </>
        )}

        <main className="flex-1 overflow-y-auto bg-white pb-20">
          <Outlet />
        </main>

        <nav className="absolute bottom-0 left-0 right-0 bg-white border-t border-nu-border z-30">
          <div className="flex">
            <Link
              to="/"
              className={`flex-1 flex flex-col items-center py-3 text-xs transition-colors ${
                location.pathname === "/"
                  ? "text-nu-purple"
                  : "text-nu-text-muted"
              }`}
            >
              <Home className="w-5 h-5 mb-1" />
              Início
            </Link>
            <Link
              to="/transfer"
              className={`flex-1 flex flex-col items-center py-3 text-xs transition-colors ${
                location.pathname === "/transfer"
                  ? "text-nu-purple"
                  : "text-nu-text-muted"
              }`}
            >
              <ArrowLeftRight className="w-5 h-5 mb-1" />
              Transferir
            </Link>
          </div>
        </nav>
      </div>
    </PhoneShell>
  );
}

import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Sun, Moon, LogOut, CheckSquare, BarChart2, Target } from 'lucide-react';
import { Button, ConfirmModal } from '../components/ui';
import { useAuthStore, useThemeStore } from '../stores';

export const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleConfirmLogout = () => {
    setIsLogoutModalOpen(false);
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/', icon: <BarChart2 className="w-4 h-4" /> },
    { label: 'Tarefas', path: '/tasks', icon: <CheckSquare className="w-4 h-4" /> },
    { label: 'Metas', path: '/goals', icon: <Target className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200 flex flex-col">
      {/* Header com semântica estrita e acessibilidade */}
      <header className="border-b border-[var(--border-default)] bg-[var(--bg-surface)] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-4 md:gap-8 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-2.5 sm:gap-3 shrink-0 select-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-lg"
            >
              <div className="w-9 h-9 rounded-xl bg-[var(--brand-primary)] text-[var(--brand-contrast)] flex items-center justify-center font-bold text-lg shadow-sm">
                T
              </div>
              <span className="font-bold tracking-tight text-lg">TodoX</span>
            </Link>

            <nav aria-label="Navegação Principal" className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--brand-subtle)] text-[var(--brand-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Alternador de Tema */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </Button>

            {/* Dados do Usuário e Logout */}
            <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-3 border-l border-[var(--border-default)]">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate max-w-[150px]">
                  {user?.name || 'Usuário'}
                </p>
                <p className="text-[10px] text-[var(--text-secondary)] truncate max-w-[150px]">
                  {user?.email}
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsLogoutModalOpen(true)}
                aria-label="Encerrar sessão"
                leftIcon={<LogOut className="w-4 h-4" />}
              >
                <span className="hidden sm:inline">Sair</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Conteúdo dinâmico da rota filha (com folga inferior no mobile para a bottom nav) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-8">
        <Outlet />
      </main>

      {/* Navegação Inferior Fixa para Mobile (< md) */}
      <nav
        aria-label="Navegação Mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="flex items-stretch justify-around max-w-md mx-auto px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={`flex-1 min-h-[56px] flex flex-col items-center justify-center gap-1 px-2 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)] rounded-lg ${
                  isActive
                    ? 'text-[var(--brand-primary)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className={`px-3 py-1 rounded-full transition-colors ${
                    isActive ? 'bg-[var(--brand-subtle)]' : ''
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Modal de Confirmação de Logout */}
      <ConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Encerrar sessão"
        description="Deseja realmente sair da sua conta TodoX?"
        confirmLabel="Sair da conta"
        variant="danger"
      />
    </div>
  );
};

import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../AppLayout';
import { useAuthStore, useThemeStore } from '../../stores';

function renderLayout(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<div>Página Dashboard</div>} />
          <Route path="/tasks" element={<div>Página Tarefas</div>} />
          <Route path="/goals" element={<div>Página Metas</div>} />
        </Route>
        <Route path="/login" element={<div>Página Login</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('AppLayout — Navegação Desktop & Mobile (RNF01)', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: { id: 'u-1', name: 'Bruno Macedo', email: 'bruno@todox.dev' },
      token: 'jwt-token',
      isAuthenticated: true,
    });
    useThemeStore.getState().setTheme('dark');
  });

  it('renderiza navegação principal e navegação mobile com todos os links e aria-current na rota ativa', () => {
    renderLayout('/tasks');

    const desktopNav = screen.getByRole('navigation', { name: 'Navegação Principal' });
    const mobileNav = screen.getByRole('navigation', { name: 'Navegação Mobile' });

    for (const nav of [desktopNav, mobileNav]) {
      const dashboardLink = within(nav).getByRole('link', { name: 'Dashboard' });
      const tasksLink = within(nav).getByRole('link', { name: 'Tarefas' });
      const goalsLink = within(nav).getByRole('link', { name: 'Metas' });

      expect(dashboardLink).not.toHaveAttribute('aria-current', 'page');
      expect(tasksLink).toHaveAttribute('aria-current', 'page');
      expect(goalsLink).not.toHaveAttribute('aria-current', 'page');
    }

    expect(screen.getByText('Página Tarefas')).toBeInTheDocument();
  });

  it('permite navegar pela barra mobile e atualizar o indicador de página ativa', async () => {
    const user = userEvent.setup();
    renderLayout('/');

    const mobileNav = screen.getByRole('navigation', { name: 'Navegação Mobile' });
    const goalsLink = within(mobileNav).getByRole('link', { name: 'Metas' });

    await user.click(goalsLink);

    expect(screen.getByText('Página Metas')).toBeInTheDocument();
    expect(within(mobileNav).getByRole('link', { name: 'Metas' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('alterna tema e exige confirmação via modal antes de encerrar sessão', async () => {
    const user = userEvent.setup();
    renderLayout('/');

    const themeButton = screen.getByRole('button', { name: 'Ativar modo claro' });
    await user.click(themeButton);
    expect(useThemeStore.getState().theme).toBe('light');

    const logoutButton = screen.getByRole('button', { name: 'Encerrar sessão' });
    await user.click(logoutButton);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Deseja realmente sair da sua conta TodoX?')).toBeInTheDocument();

    // Cancelar mantém usuário logado
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Confirmar encerra sessão e redireciona
    await user.click(logoutButton);
    await user.click(screen.getByRole('button', { name: 'Sair da conta' }));

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(screen.getByText('Página Login')).toBeInTheDocument();
  });
});

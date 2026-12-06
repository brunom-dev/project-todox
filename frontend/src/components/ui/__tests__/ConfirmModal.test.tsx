import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmModal } from '../ConfirmModal';

describe('ConfirmModal — Diálogo Acessível de Confirmação', () => {
  it('renderiza título, descrição e chama onClose ao cancelar sem disparar onConfirm', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    render(
      <ConfirmModal
        isOpen
        onClose={onClose}
        onConfirm={onConfirm}
        title="Excluir tarefa"
        description='Deseja realmente excluir a tarefa "Estudar"?'
        confirmLabel="Excluir tarefa"
      />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Deseja realmente excluir a tarefa "Estudar"?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('dispara onConfirm ao clicar no botão de confirmação e fecha com Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    render(
      <ConfirmModal
        isOpen
        onClose={onClose}
        onConfirm={onConfirm}
        title="Encerrar sessão"
        description="Deseja sair da sua conta?"
        confirmLabel="Sair da conta"
      />
    );

    await user.click(screen.getByRole('button', { name: 'Sair da conta' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

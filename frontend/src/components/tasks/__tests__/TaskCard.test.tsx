import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskCard } from '../TaskCard';
import type { Task } from '../../../types';

const sampleTask: Task = {
  id: 'task-1',
  title: 'Revisar arquitetura mobile',
  description: 'Garantir botões acessíveis por toque',
  status: 'TODO',
  dueDate: '2026-12-20T23:59:59.000Z',
  userId: 'user-1',
  categoryId: null,
  goalId: 'goal-1',
  goal: {
    id: 'goal-1',
    title: 'Passar no Semestre',
  },
  createdAt: '2026-12-01T12:00:00.000Z',
};

describe('TaskCard — Acessibilidade, Vínculo de Meta e Ações Touch', () => {
  it('renderiza checkbox acessível, exibe meta vinculada e dispara onToggleStatus ao clicar', async () => {
    const user = userEvent.setup();
    const onToggleStatus = vi.fn();
    const onDelete = vi.fn();

    render(
      <TaskCard
        task={sampleTask}
        onToggleStatus={onToggleStatus}
        onDelete={onDelete}
      />
    );

    expect(screen.getByText('Passar no Semestre')).toBeInTheDocument();

    const checkbox = screen.getByRole('checkbox', {
      name: /Marcar tarefa "Revisar arquitetura mobile" como concluída/i,
    });
    expect(checkbox).toHaveAttribute('aria-checked', 'false');

    await user.click(checkbox);
    expect(onToggleStatus).toHaveBeenCalledWith('task-1', 'TODO');
  });

  it('mantém ações visíveis no mobile e dispara onEdit/onDelete sem window.confirm', async () => {
    const user = userEvent.setup();
    const onToggleStatus = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const onStatusChange = vi.fn();

    render(
      <TaskCard
        task={sampleTask}
        onToggleStatus={onToggleStatus}
        onEdit={onEdit}
        onDelete={onDelete}
        onStatusChange={onStatusChange}
      />
    );

    const editBtn = screen.getByRole('button', {
      name: 'Editar tarefa: Revisar arquitetura mobile',
    });
    const deleteBtn = screen.getByRole('button', {
      name: 'Excluir tarefa: Revisar arquitetura mobile',
    });

    expect(editBtn.parentElement).toHaveClass('opacity-100');

    await user.click(editBtn);
    expect(onEdit).toHaveBeenCalledWith(sampleTask);

    await user.click(deleteBtn);
    expect(onDelete).toHaveBeenCalledWith('task-1');

    const statusSelect = screen.getByRole('combobox', {
      name: 'Alterar status da tarefa Revisar arquitetura mobile',
    });
    await user.selectOptions(statusSelect, 'IN_PROGRESS');
    expect(onStatusChange).toHaveBeenCalledWith('task-1', 'IN_PROGRESS');
  });
});

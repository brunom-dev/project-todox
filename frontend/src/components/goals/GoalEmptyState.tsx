import React from 'react';
import { Target, Plus, ListFilter } from 'lucide-react';
import { Button } from '../ui';

interface GoalEmptyStateProps {
  onCreateGoal: () => void;
  isFiltered?: boolean;
  onClearFilters?: () => void;
}

export const GoalEmptyState: React.FC<GoalEmptyStateProps> = ({
  onCreateGoal,
  isFiltered = false,
  onClearFilters,
}) => {
  return (
    <div
      role="region"
      aria-label="Nenhuma meta cadastrada"
      className="p-12 rounded-2xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-default)] text-center flex flex-col items-center justify-center space-y-4 my-6"
    >
      <div className="w-16 h-16 rounded-2xl bg-[var(--brand-subtle)] text-[var(--brand-primary)] flex items-center justify-center">
        {isFiltered ? (
          <ListFilter className="w-8 h-8" aria-hidden="true" />
        ) : (
          <Target className="w-8 h-8" aria-hidden="true" />
        )}
      </div>

      <div className="max-w-md space-y-1.5">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          {isFiltered ? 'Nenhuma meta encontrada neste filtro' : 'Nenhuma meta cadastrada ainda'}
        </h3>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          {isFiltered
            ? 'Nenhuma meta corresponde à categoria de filtro selecionada no momento.'
            : 'Defina seus objetivos estratégicos de médio e longo prazo (como aprovação em provas, projetos profissionais ou saúde) e acompanhe a evolução automática das tarefas vinculadas.'}
        </p>
      </div>

      <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
        {isFiltered && onClearFilters && (
          <Button variant="outline" size="md" onClick={onClearFilters}>
            Ver Todas as Metas
          </Button>
        )}

        <Button
          variant="primary"
          size="md"
          onClick={onCreateGoal}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          {isFiltered ? 'Nova Meta' : 'Criar Minha Primeira Meta'}
        </Button>
      </div>
    </div>
  );
};

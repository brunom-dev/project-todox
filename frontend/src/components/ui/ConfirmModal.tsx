import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  isLoading?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  isLoading = false,
}) => {
  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  const isDanger = variant === 'danger';

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} maxWidth="sm">
      <div className="space-y-5">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isDanger
                ? 'bg-[var(--state-danger-bg)] text-[var(--state-danger)]'
                : 'bg-[var(--brand-subtle)] text-[var(--brand-primary)]'
            }`}
            aria-hidden="true"
          >
            <AlertTriangle className="w-5 h-5" />
          </div>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed pt-0.5">
            {description}
          </p>
        </div>

        <div className="pt-4 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 border-t border-[var(--border-default)]">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleClose}
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>

          <Button
            type="button"
            variant={variant}
            size="md"
            onClick={onConfirm}
            isLoading={isLoading}
            loadingText="Processando..."
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

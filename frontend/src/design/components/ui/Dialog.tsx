import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onClose,
  title,
  description,
  children,
  className,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      triggerRef.current = document.activeElement as HTMLElement | null;
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
      triggerRef.current?.focus();
      triggerRef.current = null;
    }
  }, [open]);

  const handleCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className={twMerge(
        clsx(
          'bg-surface-1 text-text shadow-float border border-border/70 p-0 m-0',
          'fixed inset-x-0 bottom-0 top-auto w-full max-w-none rounded-t-lg rounded-b-none',
          'sm:inset-auto sm:m-auto sm:max-w-lg sm:w-[calc(100%-2rem)] sm:rounded-md',
          'backdrop:bg-bg/70 backdrop:backdrop-blur-sm',
          'open:animate-in transition-all duration-base ease-depart',
          'pb-[env(safe-area-inset-bottom)] sm:pb-0',
          className
        )
      )}
    >
      <div className="p-space-4 sm:p-space-6 space-y-space-4">
        <div className="flex items-start justify-between gap-space-4 border-b border-border/50 pb-space-3">
          <div>
            <h2 id={titleId} className="font-display text-xl font-bold text-text">
              {title}
            </h2>
            {description && (
              <p id={descId} className="text-xs text-text-2 mt-0.5">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-8 h-8 [@media(pointer:coarse)]:min-w-[44px] [@media(pointer:coarse)]:min-h-[44px] rounded-sm text-text-2 hover:text-text hover:bg-surface-2 transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div>{children}</div>
      </div>
    </dialog>
  );
};

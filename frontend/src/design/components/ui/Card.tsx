import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  surface?: 1 | 2 | 3;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ children, interactive = false, surface = 1, className, onClick, onKeyDown, ...props }, ref) => {
    const surfaceClass = {
      1: 'bg-surface-1',
      2: 'bg-surface-2',
      3: 'bg-surface-3',
    }[surface];

    const isClickable = interactive && Boolean(onClick);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || !isClickable || !onClick) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
      }
    };

    return (
      <div
        ref={ref}
        role={isClickable ? 'button' : undefined}
        tabIndex={isClickable ? 0 : undefined}
        onClick={onClick}
        onKeyDown={isClickable ? handleKeyDown : onKeyDown}
        className={twMerge(
          clsx(
            surfaceClass,
            'border border-border/70 rounded-md p-space-4 md:p-space-6 transition-all duration-base',
            interactive &&
              'cursor-pointer hover:bg-surface-2 hover:border-action/40 hover:-translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
            className
          )
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

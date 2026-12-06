import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Sun, Moon, Waves, TrainFront, Layers } from 'lucide-react';
import { clsx } from 'clsx';
import { useTheme } from '../design/theme/ThemeProvider';
import { RouteNetwork } from '../design/background/RouteNetwork';
import { Button } from '../design/components/ui';

const NAV_ITEMS = [
  { to: '/', label: 'Book', icon: TrainFront, end: true },
  { to: '/design', label: 'Design', icon: Layers, end: false },
];

export const AppShell: React.FC = () => {
  const { theme, toggleTheme, calmMode, isSystemCalm, toggleCalmMode } = useTheme();

  return (
    <div className="relative min-h-[100dvh] text-text selection:bg-action selection:text-on-action flex flex-col">
      {/* 2D Canvas Route Network Background mounted once at root */}
      <RouteNetwork />

      {/* Frosted Header Bar (56px) */}
      <header className="sticky top-0 z-sticky h-[56px] backdrop-blur-md bg-raised/80 border-b border-border/60 px-space-4 sm:px-space-6 lg:px-space-8 flex items-center justify-between gap-space-4">
        <div className="flex items-center gap-space-8">
          <NavLink
            to="/"
            className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-xs"
          >
            {/* Route-line SVG mark */}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                d="M4 17H9.5L19 6.5"
                stroke="var(--color-action)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="4"
                cy="17"
                r="2.5"
                fill="var(--color-bg)"
                stroke="var(--color-action)"
                strokeWidth="2"
              />
              <circle cx="19" cy="6.5" r="2.75" fill="var(--color-accent)" />
            </svg>
            <span className="font-display font-bold text-xl tracking-tight text-text">
              RailRush
            </span>
          </NavLink>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden sm:flex items-center gap-space-6 h-[56px]">
            {NAV_ITEMS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  clsx(
                    'relative inline-flex items-center h-full text-sm font-medium transition-colors duration-fast',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-xs',
                    isActive ? 'text-action font-semibold' : 'text-text-2 hover:text-text'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{label}</span>
                    <span
                      aria-hidden="true"
                      className={clsx(
                        'absolute bottom-0 left-0 right-0 h-[2px] bg-action transition-transform duration-base ease-depart origin-left',
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Theme & Calm Mode Controls */}
        <div className="flex items-center gap-2">
          {/* Mobile 44px icon buttons */}
          <button
            type="button"
            onClick={toggleCalmMode}
            disabled={isSystemCalm}
            aria-label={
              isSystemCalm
                ? 'Calm Mode enabled by system preference'
                : calmMode
                  ? 'Disable Calm Mode'
                  : 'Enable Calm Mode'
            }
            aria-pressed={calmMode}
            className={clsx(
              'sm:hidden inline-flex items-center justify-center w-[44px] h-[44px] rounded-sm border border-border-strong bg-surface-2 text-text transition-colors duration-fast',
              'hover:bg-surface-3 disabled:opacity-50 disabled:cursor-not-allowed',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
              calmMode && 'border-action text-action'
            )}
          >
            <Waves className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-pressed={theme === 'light'}
            className="sm:hidden inline-flex items-center justify-center w-[44px] h-[44px] rounded-sm border border-border-strong bg-surface-2 text-text transition-colors duration-fast hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {/* Desktop labeled buttons */}
          <Button
            size="sm"
            variant="secondary"
            onClick={toggleCalmMode}
            disabled={isSystemCalm}
            aria-pressed={calmMode}
            className="hidden sm:inline-flex"
            title="Toggle Reduced Motion & Ambient Animation"
          >
            Calm Mode: {isSystemCalm ? 'ON (system)' : calmMode ? 'ON' : 'OFF'}
          </Button>

          <Button
            size="sm"
            variant="secondary"
            onClick={toggleTheme}
            aria-pressed={theme === 'light'}
            className="hidden sm:inline-flex"
            title="Toggle Light / Dark Mode"
          >
            {theme === 'dark' ? 'Light' : 'Dark'}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-space-4 sm:px-space-6 lg:px-space-8 py-space-8 pb-24 sm:pb-space-8">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile"
        className="sm:hidden fixed bottom-0 inset-x-0 z-sticky backdrop-blur-md bg-raised/90 border-t border-border/60 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-2 h-[56px]">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-xs font-medium transition-colors duration-fast',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-inset',
                  isActive ? 'text-action font-semibold' : 'text-text-2'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    aria-hidden="true"
                    className={clsx(
                      'absolute top-0 left-1/4 right-1/4 h-[2px] bg-action transition-transform duration-base ease-depart',
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    )}
                  />
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};

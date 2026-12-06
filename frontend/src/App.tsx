import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ToastProvider } from './design/components/ui';
import { Home } from './pages/Home';
import { DesignSystem } from './pages/DesignSystem';

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<Home />} />
            <Route path="/design" element={<DesignSystem />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
};

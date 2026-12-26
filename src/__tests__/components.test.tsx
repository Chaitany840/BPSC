import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { AuthProvider } from '@/context/AuthContext';
import { QuestionOfTheDay } from '@/components/QuestionOfTheDay';
import { AdminRoute } from '@/components/ProtectedRoute';

vi.mock('@/services/api', () => ({
  api: {
    get: vi.fn().mockRejectedValue(new Error('offline')),
    post: vi.fn().mockRejectedValue(new Error('offline')),
    patch: vi.fn().mockRejectedValue(new Error('offline')),
  },
  checkBackendHealth: vi.fn().mockResolvedValue(false),
}));

const renderWithProviders = (ui: React.ReactNode) =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <AppProvider>{ui}</AppProvider>
      </AuthProvider>
    </MemoryRouter>
  );

describe('UI Component Security & Behavior Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('QuestionOfTheDay hides correct answer/explanation before submit and reveals after submit', () => {
    renderWithProviders(<QuestionOfTheDay />);

    // Before submitting: explanation & source should NOT be visible
    expect(screen.getByText(/Correct answer stays hidden until you submit/i)).toBeInTheDocument();
    expect(screen.queryByText(/Source:/i)).not.toBeInTheDocument();

    // Select Option A and submit
    const submitBtn = screen.getByRole('button', { name: /Submit Answer/i });
    expect(submitBtn).toBeDisabled();

    const optABtn = screen.getByText('A').closest('button')!;
    fireEvent.click(optABtn);
    expect(submitBtn).not.toBeDisabled();
    fireEvent.click(submitBtn);

    // After submitting: source reference appears
    expect(screen.getByText(/Source:/i)).toBeInTheDocument();
  });

  it('AdminRoute strictly blocks unauthenticated users from viewing admin content', async () => {
    renderWithProviders(
      <AdminRoute>
        <div>SECRET_ADMIN_PANEL_CONTENT</div>
      </AdminRoute>
    );

    expect(await screen.findByText(/Administrator Access Required/i)).toBeInTheDocument();
    expect(screen.queryByText('SECRET_ADMIN_PANEL_CONTENT')).not.toBeInTheDocument();
  });
});

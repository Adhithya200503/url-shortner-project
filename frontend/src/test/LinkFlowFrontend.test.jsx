import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { RegisterPage } from '../pages/RegisterPage';
import { LoginPage } from '../pages/LoginPage';
import { CreateLinkPage } from '../pages/CreateLinkPage';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { CopyButton } from '../components/urls/CopyButton';
import { authService } from '../services/authService';
import { urlService } from '../services/urlService';

vi.mock('../services/authService', () => ({
  authService: {
    getCurrentUser: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

vi.mock('../services/urlService', () => ({
  urlService: {
    createShortLink: vi.fn(),
    checkAlias: vi.fn(),
  },
}));

function renderWithProviders(ui, { initialEntries = ['/'] } = {}) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

describe('LinkFlow Frontend Core Flows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authService.getCurrentUser.mockRejectedValue(new Error('Not authenticated'));
  });

  it('validates registration password mismatch and submits valid registration', async () => {
    const user = userEvent.setup();
    authService.register.mockResolvedValue({
      user: { id: 1, name: 'Jane Doe', email: 'jane@example.com', role: 'USER' },
    });

    renderWithProviders(
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<div>Dashboard Home</div>} />
      </Routes>,
      { initialEntries: ['/register'] }
    );

    await user.type(screen.getByLabelText(/full name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/email address/i), 'jane@example.com');
    await user.type(screen.getByLabelText(/^password$/i, { selector: 'input' }), 'StrongPass!123');
    await user.type(screen.getByLabelText(/confirm password/i, { selector: 'input' }), 'Mismatch123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    expect(authService.register).not.toHaveBeenCalled();

    const confirmInput = screen.getByLabelText(/confirm password/i, { selector: 'input' });
    await user.clear(confirmInput);
    await user.type(confirmInput, 'StrongPass!123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'StrongPass!123',
      });
    });
    expect(await screen.findByText('Dashboard Home')).toBeInTheDocument();
  });

  it('handles login API errors and successful login navigation', async () => {
    const user = userEvent.setup();
    authService.login.mockRejectedValueOnce({
      response: { status: 401, data: { message: 'Invalid email or password' } },
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<div>Dashboard Loaded</div>} />
      </Routes>,
      { initialEntries: ['/login'] }
    );

    await user.type(screen.getByLabelText(/email address/i), 'jane@example.com');
    await user.type(screen.getByLabelText(/password/i, { selector: 'input' }), 'WrongPass1');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();

    authService.login.mockResolvedValueOnce({
      user: { id: 1, name: 'Jane Doe', email: 'jane@example.com', role: 'USER' },
    });
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Dashboard Loaded')).toBeInTheDocument();
  });

  it('redirects unauthenticated users away from protected routes', async () => {
    authService.getCurrentUser.mockRejectedValue(new Error('Unauthorized'));

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Gate</div>} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <div>Secret Dashboard</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/dashboard'] }
    );

    expect(await screen.findByText('Login Gate')).toBeInTheDocument();
    expect(screen.queryByText('Secret Dashboard')).not.toBeInTheDocument();
  });

  it('creates a short URL and copies it to clipboard', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    urlService.checkAlias.mockResolvedValue({
      alias: 'docs-launch',
      available: true,
      message: 'This custom alias is available',
    });
    urlService.createShortLink.mockResolvedValue({
      id: 42,
      originalUrl: 'https://example.com/docs/getting-started',
      shortCode: 'docs-launch',
      customAlias: 'docs-launch',
      shortUrl: 'http://localhost:8080/docs-launch',
      status: 'ACTIVE',
      totalClicks: 0,
    });

    renderWithProviders(
      <Routes>
        <Route path="/dashboard/create" element={<CreateLinkPage />} />
      </Routes>,
      { initialEntries: ['/dashboard/create'] }
    );

    await user.type(screen.getByLabelText(/original url/i), 'https://example.com/docs/getting-started');
    await user.type(screen.getByLabelText(/custom alias/i), 'docs-launch');
    await user.click(screen.getByRole('button', { name: /generate short link/i }));

    expect(await screen.findByText('http://localhost:8080/docs-launch')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /copy http:\/\/localhost:8080\/docs-launch/i }));
    expect(writeText).toHaveBeenCalledWith('http://localhost:8080/docs-launch');
  });

  it('copies text using CopyButton', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<CopyButton text="http://localhost:8080/abc123" label="Copy Link" />);
    await user.click(screen.getByRole('button', { name: /copy/i }));
    expect(writeText).toHaveBeenCalledWith('http://localhost:8080/abc123');
    expect(await screen.findByText('Copied')).toBeInTheDocument();
  });
});

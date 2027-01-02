import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

import AcceptInvitation from './AcceptInvitation';
import Register from './Register';

const mocks = vi.hoisted(() => ({
  accept: vi.fn(),
  register: vi.fn(),
  signedIn: { value: false },
}));

vi.mock('@/api/orgs.api', () => ({ orgsApi: { acceptInvitation: mocks.accept } }));
vi.mock('@/api/site-settings.api', () => ({
  siteSettingsApi: { get: async () => ({ registrationMode: 'INVITE_ONLY' }) },
}));
vi.mock('@/components/layout/PublicHeader', () => ({ PublicHeader: () => null }));
vi.mock('@/stores/auth.store', () => ({
  useAuthStore: (pick?: (state: unknown) => unknown) => {
    const state = { isAuthenticated: mocks.signedIn.value, register: mocks.register };
    return pick ? pick(state) : state;
  },
}));

function open(path: string) {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/invitations/:token/accept" element={<AcceptInvitation />} />
          <Route path="/register" element={<Register />} />
          <Route path="/setup-2fa" element={<p>two-factor page</p>} />
          <Route path="/:org" element={<p>org page</p>} />
          <Route path="/:org/:team" element={<p>team page</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.signedIn.value = false;
});

it('joins the team when you are signed in and accept', async () => {
  mocks.signedIn.value = true;
  mocks.accept.mockResolvedValue({ org: { slug: 'acme' }, team: { slug: 'web' } });
  open('/invitations/tok-1/accept');
  expect(mocks.accept).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Accept invitation' }));
  expect(await screen.findByText('team page')).toBeInTheDocument();
  expect(mocks.accept).toHaveBeenCalledWith('tok-1');
});

it('says why an invitation is refused', async () => {
  mocks.signedIn.value = true;
  mocks.accept.mockRejectedValue(new Error('Invitation has expired'));
  open('/invitations/tok-1/accept');
  fireEvent.click(screen.getByRole('button', { name: 'Accept invitation' }));
  expect(await screen.findByText('Invitation has expired')).toBeInTheDocument();
});

it('offers an account or signing in to someone who is signed out', () => {
  open('/invitations/tok-1/accept');
  const main = screen.getByRole('main');
  const links = [...main.querySelectorAll('a')].map((link) => link.getAttribute('href'));
  expect(links).toEqual(['/register?invitation=tok-1', '/login?invitation=tok-1']);
});

it('registers with the invitation', async () => {
  mocks.register.mockResolvedValue(undefined);
  open('/register?invitation=tok-1');
  fireEvent.change(await screen.findByLabelText('Display name'), { target: { value: 'Jo' } });
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'jo' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'jo@example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'long-enough-1' } });
  fireEvent.click(screen.getByRole('button', { name: /create account/i }));
  await waitFor(() =>
    expect(mocks.register).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'jo@example.com', invitationToken: 'tok-1' }),
    ),
  );
});

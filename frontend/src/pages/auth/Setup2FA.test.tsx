import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';

import Setup2FA from './Setup2FA';

const SECRET = 'JBSWY3DPEHPK3PXP';

vi.mock('@/api/auth.api', () => ({
  authApi: {
    enable2FA: async () => ({
      secret: SECRET,
      otpauthUrl: `otpauth://totp/Axiom:tim?secret=${SECRET}&issuer=Axiom`,
    }),
  },
}));
vi.mock('@/stores/auth.store', () => ({
  useAuthStore: () => ({ loadUser: vi.fn(), logout: vi.fn() }),
}));

it('draws the QR code itself, so the secret goes to nobody else', async () => {
  const { container } = render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Setup2FA />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  expect(await screen.findByRole('img', { name: '2FA QR code' })).toBeInTheDocument();
  for (const element of container.querySelectorAll('[src], [href]')) {
    const address = element.getAttribute('src') ?? element.getAttribute('href') ?? '';
    expect(address).not.toContain(SECRET);
  }
});

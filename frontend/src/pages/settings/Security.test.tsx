import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

const disable2FA = vi.hoisted(() => vi.fn());
const loadUser = vi.hoisted(() => vi.fn());
vi.mock('@/api/auth.api', () => ({ authApi: { disable2FA } }));
vi.mock('@/stores/auth.store', () => ({
  useAuthStore: () => ({ user: { twoFactorEnabled: true }, loadUser }),
}));

import Security from './Security';

beforeEach(() => {
  vi.clearAllMocks();
  render(
    <MemoryRouter>
      <Security />
    </MemoryRouter>,
  );
});

async function turnOff(code: string) {
  await userEvent.click(screen.getByRole('button', { name: 'Turn off 2FA' }));
  await userEvent.type(screen.getByLabelText('6-digit code'), code);
  await userEvent.click(screen.getByRole('button', { name: 'Turn off' }));
}

it('turns two-factor off with a code', async () => {
  disable2FA.mockResolvedValue({ enabled: false });
  await turnOff('123456');
  expect(disable2FA).toHaveBeenCalledWith('123456');
  await waitFor(() => expect(loadUser).toHaveBeenCalled());
  expect(screen.queryByLabelText('6-digit code')).not.toBeInTheDocument();
});

it('keeps it on and says why when the code is wrong', async () => {
  disable2FA.mockRejectedValue(new Error('Invalid 2FA code'));
  await turnOff('000000');
  expect(await screen.findByText('Invalid 2FA code')).toBeInTheDocument();
  expect(loadUser).not.toHaveBeenCalled();
});

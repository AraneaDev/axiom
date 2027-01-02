import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';

const count = vi.hoisted(() => vi.fn());
vi.mock('@/api/notifications.api', () => ({
  notificationsApi: { getUnreadCount: count },
}));

import { NotificationCenter } from './NotificationCenter';

it('says what the number on the bell is', async () => {
  count.mockResolvedValue({ count: 3 });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <NotificationCenter />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  expect(await screen.findByRole('button', { name: 'Notifications, 3 unread' })).toBeVisible();
});

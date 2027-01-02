import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';

import type { SearchResultItem } from '@/lib/types';

import { IssueRow } from './SearchResultRows';

it('does not show a low priority as a success', () => {
  const item = {
    id: '1',
    key: 'AXM-1',
    title: 'A',
    type: 'TASK',
    priority: 'LOW',
    status: 'Todo',
    url: '/',
  };
  render(
    <MemoryRouter>
      <IssueRow item={item as unknown as SearchResultItem} />
    </MemoryRouter>,
  );
  expect(screen.getByText('Low').className).not.toContain('success');
});

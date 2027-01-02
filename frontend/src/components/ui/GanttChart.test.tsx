import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { GanttChart } from './GanttChart';

vi.mock('@/api/client', () => ({ patch: vi.fn(), del: vi.fn(), post: vi.fn() }));

it('names the bars of several projects by the key of their own project', () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const issue = {
    id: '1',
    number: 5,
    title: 'Chatbot',
    type: 'TASK',
    priority: 'LOW',
    startDate: '2027-01-02',
    dueDate: '2027-01-20',
    labels: [],
    project: { prefix: 'AIA', slug: 'ai', team: { slug: 't', org: { slug: 'o' } } },
    _count: { children: 0 },
  };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GanttChart
        issues={[issue]}
        links={[]}
        zoom="weeks"
        projectPrefix=""
        projectId=""
        onIssueClick={() => undefined}
        multiProject
      />
    </QueryClientProvider>,
  );
  expect(screen.getByText('AIA-5 Chatbot')).toBeInTheDocument();
});

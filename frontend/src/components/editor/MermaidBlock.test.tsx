import { render, waitFor } from '@testing-library/react';
import mermaid from 'mermaid';
import { expect, it, vi } from 'vitest';

import { MermaidBlock } from './MermaidBlock';

it('draws diagrams in strict mode, so a link in one cannot run a script', async () => {
  const initialize = vi.spyOn(mermaid, 'initialize');
  vi.spyOn(mermaid, 'render').mockResolvedValue({ svg: '<svg></svg>', diagramType: 'flowchart' });
  const { container } = render(<MermaidBlock code="graph TD" />);
  await waitFor(() => expect(container.querySelector('svg')).not.toBeNull());
  expect(initialize).toHaveBeenCalledWith(expect.objectContaining({ securityLevel: 'strict' }));
});

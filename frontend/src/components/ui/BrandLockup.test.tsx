import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BrandLockup } from './BrandLockup';

describe('BrandLockup', () => {
  it('names a link around it "Axiom", also with the kana', () => {
    render(
      <a href="/">
        <BrandLockup kana />
      </a>,
    );
    expect(screen.getByRole('link', { name: 'Axiom' })).toBeInTheDocument();
    expect(screen.getByText('アクシオム')).toHaveAttribute('aria-hidden', 'true');
  });

  it('leaves the kana out unless asked', () => {
    render(<BrandLockup />);
    expect(screen.getByText('Axiom')).toBeInTheDocument();
    expect(screen.queryByText('アクシオム')).not.toBeInTheDocument();
  });
});

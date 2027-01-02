import { LogIn, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router';

import { BrandLockup } from '@/components/ui/BrandLockup';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useDarkMode } from '@/hooks/useDarkMode';

/**
 *
 * @param root0
 * @param root0.showSignIn
 */
export function PublicHeader({ showSignIn = false }: { showSignIn?: boolean }) {
  const { isDark, toggle } = useDarkMode();

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border">
      <Link to="/">
        <BrandLockup size="lg" kana />
      </Link>
      <div className="flex items-center gap-3">
        <button
          onClick={toggle}
          className="p-2 rounded-md text-text-secondary hover:text-text hover:bg-surface-tertiary transition-colors"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        {showSignIn && (
          <ButtonLink to="/login" variant="outline" size="sm">
            <LogIn className="h-4 w-4" /> Sign in
          </ButtonLink>
        )}
      </div>
    </header>
  );
}

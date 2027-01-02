import { cn } from '@/lib/utils';

import { BrandMark } from './BrandMark';

const sizes = {
  sm: { mark: 'h-7 w-7', name: 'text-[13px]', kana: 'text-[9px]' },
  lg: { mark: 'h-9 w-9', name: 'text-base', kana: 'text-[11px]' },
};

/**
 * The mark with the name beside it. A screen reader hears "Axiom" once.
 * @param root0 - Props.
 * @param root0.size - Small for the app header, large for the pages before signing in.
 * @param root0.kana - Show the name in katakana below it, on screens with room for it.
 */
export function BrandLockup({ size = 'sm', kana }: { size?: 'sm' | 'lg'; kana?: boolean }) {
  const look = sizes[size];
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark className={look.mark} />
      <span className={cn('flex flex-col', size === 'sm' && 'max-[359px]:sr-only')}>
        <span
          className={cn(
            'font-mono font-medium uppercase leading-tight tracking-[0.14em] text-text',
            look.name,
          )}
        >
          Axiom
        </span>
        {kana && (
          <span
            aria-hidden="true"
            className={cn(
              'font-kana leading-tight tracking-[0.2em] text-accent',
              look.kana,
              size === 'sm' && 'hidden lg:block',
            )}
          >
            アクシオム
          </span>
        )}
      </span>
    </span>
  );
}

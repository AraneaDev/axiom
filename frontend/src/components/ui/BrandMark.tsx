import { cn } from '@/lib/utils';

/**
 * The mark of Axiom, 理 ("principle"): the same strokes as docs/images/mark.svg. Its tile is
 * dark in both themes, so the colours are fixed and not tokens.
 * @param root0 - Props.
 * @param root0.className - Classes, usually the size.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={cn('shrink-0', className)}>
      <rect width="64" height="64" rx="8" fill="#08090b" />
      <path
        d="M5 13H26M7 31H24M4 52L27 47M15.5 13V49M34 14H58V37H34ZM34 25.5H58M46 14V58M34 47H58M30 58H62"
        stroke="#3bff9e"
        strokeWidth="4"
      />
      <circle cx="58" cy="6" r="3" fill="#957aff" />
    </svg>
  );
}

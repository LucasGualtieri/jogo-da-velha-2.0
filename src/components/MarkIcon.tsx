import type { Mark } from '../game/types';

export function MarkIcon({ mark, className = '' }: { mark: Mark; className?: string }) {
  return (
    <svg className={`mark mark-${mark} ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      {mark === 'X' ? <path d="M14 14 86 86M86 14 14 86" /> : <circle cx="50" cy="50" r="35" />}
    </svg>
  );
}

import { cn } from '../../utils/formatters';

export function LinkFlowLogo({ className, size = 'md', showWordmark = true }) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        className={cn(iconSize, 'shrink-0')}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="10" fill="#4F46E5" />
        <path
          d="M14.5 21.5L21.5 14.5M12.5 17.5L10.5 19.5C8.567 21.433 8.567 24.567 10.5 26.5C12.433 28.433 15.567 28.433 17.5 26.5L19.5 24.5M16.5 11.5L18.5 9.5C20.433 7.567 23.567 7.567 25.5 9.5C27.433 11.433 27.433 14.567 25.5 16.5L23.5 18.5"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span className={cn('font-bold tracking-tight text-slate-900 dark:text-white', textSize)}>
          Link<span className="text-indigo-600 dark:text-indigo-400">Flow</span>
        </span>
      )}
    </span>
  );
}

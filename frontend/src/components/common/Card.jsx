import { cn } from '../../utils/formatters';

export function Card({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200/90 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return <div className={cn('px-6 pt-5 pb-3', className)}>{children}</div>;
}

export function CardTitle({ children, className }) {
  return (
    <h3 className={cn('text-base font-semibold text-slate-900 dark:text-white', className)}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className }) {
  return <p className={cn('mt-0.5 text-sm text-slate-500 dark:text-slate-400', className)}>{children}</p>;
}

export function CardContent({ children, className }) {
  return <div className={cn('px-6 pb-6 pt-2', className)}>{children}</div>;
}

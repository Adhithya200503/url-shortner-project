import { Card, CardContent } from '../common/Card';
import { cn, formatNumber } from '../../utils/formatters';

export function StatCard({ title, value, subtitle, icon: Icon, accentClass = 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400' }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {formatNumber(value)}
            </p>
            {subtitle && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
            )}
          </div>
          {Icon && (
            <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', accentClass)}>
              <Icon className="h-5 w-5" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

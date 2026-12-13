import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Clock,
  Link2,
  MousePointerClick,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { analyticsService } from '../services/analyticsService';
import { extractApiErrorMessage } from '../services/api';
import { formatDateTime, formatNumber, truncateUrl } from '../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { StatCard } from '../components/dashboard/StatCard';
import { DailyClicksChart } from '../components/analytics/ClickCharts';
import { QuickShortenForm } from '../components/urls/QuickShortenForm';
import { CopyButton } from '../components/urls/CopyButton';

export function DashboardOverviewPage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    try {
      const data = await analyticsService.getOverview(30);
      setOverview(data);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to load dashboard overview'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Overview</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Monitor your short links, click activity, and top performers in real time.
        </p>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Links"
            value={overview?.totalLinks ?? 0}
            subtitle="All shortened URLs created"
            icon={Link2}
          />
          <StatCard
            title="Total Clicks"
            value={overview?.totalClicks ?? 0}
            subtitle={`${formatNumber(overview?.clicksToday ?? 0)} clicks today`}
            icon={MousePointerClick}
            accentClass="bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400"
          />
          <StatCard
            title="Active Links"
            value={overview?.activeLinks ?? 0}
            subtitle="Ready to redirect visitors"
            icon={ShieldCheck}
            accentClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
          />
          <StatCard
            title="Expired Links"
            value={overview?.expiredLinks ?? 0}
            subtitle={`${formatNumber(overview?.inactiveLinks ?? 0)} deactivated`}
            icon={Clock}
            accentClass="bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
          />
        </div>
      )}

      {/* Quick URL Creation */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Shorten</CardTitle>
          <CardDescription>Create a short link right from your dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <QuickShortenForm onCreated={loadOverview} />
        </CardContent>
      </Card>

      {/* Click Activity Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Click Activity (Last 30 Days)</CardTitle>
            <CardDescription>Daily UTC click volume across all your links.</CardDescription>
          </div>
          <Link
            to="/dashboard/analytics"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            <span>Full Analytics</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-64 w-full rounded-xl" />
          ) : (
            <DailyClicksChart data={overview?.dailyClicks || []} height={260} />
          )}
        </CardContent>
      </Card>

      {/* Recent & Top Performing Links */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Links</CardTitle>
              <CardDescription>Your most recently created short links.</CardDescription>
            </div>
            <Link
              to="/dashboard/links"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-44 w-full rounded-xl" />
            ) : !overview?.recentLinks?.length ? (
              <EmptyState
                icon={Link2}
                title="No links yet"
                description="Use Quick Shorten above to create your first link."
              />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {overview.recentLinks.map((link) => (
                  <div key={link.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <a
                          href={link.shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="truncate text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          /{link.shortCode}
                        </a>
                        <Badge status={link.status} />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {truncateUrl(link.originalUrl, 52)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        {formatNumber(link.totalClicks)} clicks
                      </span>
                      <CopyButton text={link.shortUrl} label="" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top-Performing Links</CardTitle>
            <CardDescription>Ranked by total recorded clicks.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-44 w-full rounded-xl" />
            ) : !overview?.topLinks?.length ? (
              <EmptyState
                icon={BarChart3}
                title="No click performance yet"
                description="Share a short link to see top performers here."
              />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {overview.topLinks.map((link, idx) => (
                  <div key={link.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <Link
                          to={`/dashboard/analytics/${link.shortCode}`}
                          className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                        >
                          /{link.shortCode}
                        </Link>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {truncateUrl(link.originalUrl, 45)}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/dashboard/analytics/${link.shortCode}`}
                      className="shrink-0 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300"
                    >
                      {formatNumber(link.totalClicks)} clicks
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>Recent Click Activity</span>
          </CardTitle>
          <CardDescription>Latest visitor redirects recorded across your links.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-36 w-full rounded-xl" />
          ) : !overview?.recentClicks?.length ? (
            <EmptyState
              icon={MousePointerClick}
              title="No clicks recorded yet"
              description="Visit any active short link to see browser, OS, and referrer activity."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="pb-3 pr-4">Short Code</th>
                    <th className="pb-3 pr-4">Browser</th>
                    <th className="pb-3 pr-4">OS</th>
                    <th className="pb-3 pr-4">Referrer</th>
                    <th className="pb-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {overview.recentClicks.map((click, index) => (
                    <tr key={`${click.shortCode}-${click.clickedAt}-${index}`}>
                      <td className="py-3 pr-4 font-medium text-indigo-600 dark:text-indigo-400">
                        <Link to={`/dashboard/analytics/${click.shortCode}`} className="hover:underline">
                          /{click.shortCode}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{click.browser}</td>
                      <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{click.operatingSystem}</td>
                      <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">{click.referrer}</td>
                      <td className="py-3 text-right text-xs text-slate-500 dark:text-slate-400">
                        {formatDateTime(click.clickedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

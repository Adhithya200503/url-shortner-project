import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  ExternalLink,
  Globe,
  MousePointerClick,
  TrendingUp,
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
import { DailyClicksChart, PerformanceBarChart } from '../components/analytics/ClickCharts';
import { CopyButton } from '../components/urls/CopyButton';

const RANGE_OPTIONS = [
  { value: 7, label: 'Last 7 days' },
  { value: 14, label: 'Last 14 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' },
];

export function AnalyticsPage() {
  const { shortCode } = useParams();
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const response = shortCode
        ? await analyticsService.getLinkAnalytics(shortCode, days)
        : await analyticsService.getOverview(days);
      setData(response);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to load analytics data'));
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [shortCode, days]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const isLinkView = Boolean(shortCode);
  const linkInfo = isLinkView ? data?.link : null;
  const topLinksChartData = (!isLinkView && data?.topLinks
    ? data.topLinks.map((item) => ({
        label: `/${item.shortCode}`,
        count: item.totalClicks,
      }))
    : []);

  return (
    <div className="space-y-6">
      {/* Header & Date Filter */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {isLinkView && (
            <Link
              to="/dashboard/analytics"
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to All Analytics</span>
            </Link>
          )}
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {isLinkView ? `Analytics for /${shortCode}` : 'Analytics'}
            </h1>
            {linkInfo && <Badge status={linkInfo.status} />}
          </div>
          {linkInfo ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <a
                href={linkInfo.shortUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <span>{linkInfo.shortUrl}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <CopyButton text={linkInfo.shortUrl} label="Copy" size="sm" />
              <span className="truncate max-w-md">{truncateUrl(linkInfo.originalUrl, 60)}</span>
            </div>
          ) : (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Real-time click volume, top links, and visitor environment metrics.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-400" />
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            aria-label="Analytics date range"
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Clicks"
            value={data?.totalClicks ?? 0}
            subtitle="All-time recorded redirects"
            icon={MousePointerClick}
          />
          <StatCard
            title="Clicks Today"
            value={data?.clicksToday ?? 0}
            subtitle="Since 00:00 UTC today"
            icon={TrendingUp}
            accentClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
          />
          <StatCard
            title="Clicks This Week"
            value={data?.clicksThisWeek ?? 0}
            subtitle="Current UTC week"
            icon={BarChart3}
            accentClass="bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400"
          />
          <StatCard
            title="Clicks This Month"
            value={data?.clicksThisMonth ?? 0}
            subtitle="Current UTC calendar month"
            icon={Globe}
            accentClass="bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
          />
        </div>
      )}

      {/* Daily Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Click Trends (Last {days} Days)</CardTitle>
          <CardDescription>UTC daily click counts tracked on redirect.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-72 w-full rounded-xl" />
          ) : (
            <DailyClicksChart data={data?.dailyClicks || []} height={300} />
          )}
        </CardContent>
      </Card>

      {/* Link Performance / Breakdowns */}
      {isLinkView ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Browsers</CardTitle>
              <CardDescription>Clicks by visitor browser.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-56 w-full rounded-xl" />
              ) : !data?.browsers?.length ? (
                <EmptyState title="No browser data" description="No clicks recorded in this date range." />
              ) : (
                <PerformanceBarChart data={data.browsers} height={230} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Operating Systems</CardTitle>
              <CardDescription>Clicks by visitor platform.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-56 w-full rounded-xl" />
              ) : !data?.operatingSystems?.length ? (
                <EmptyState title="No OS data" description="No clicks recorded in this date range." />
              ) : (
                <PerformanceBarChart data={data.operatingSystems} height={230} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Referrers</CardTitle>
              <CardDescription>Traffic sources for this link.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-56 w-full rounded-xl" />
              ) : !data?.referrers?.length ? (
                <EmptyState title="No referrer data" description="No clicks recorded in this date range." />
              ) : (
                <PerformanceBarChart data={data.referrers} height={230} />
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Link Performance Comparison</CardTitle>
              <CardDescription>Top-performing links by total clicks.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 w-full rounded-xl" />
              ) : topLinksChartData.length === 0 ? (
                <EmptyState
                  icon={BarChart3}
                  title="No links to compare yet"
                  description="Create and share links to view comparative performance."
                />
              ) : (
                <PerformanceBarChart data={topLinksChartData} height={260} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top-Performing Links</CardTitle>
              <CardDescription>Select any link to inspect detailed breakdowns.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 w-full rounded-xl" />
              ) : !data?.topLinks?.length ? (
                <EmptyState title="No link data" description="No short links created yet." />
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.topLinks.map((link) => (
                    <div key={link.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <Link
                          to={`/dashboard/analytics/${link.shortCode}`}
                          className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          /{link.shortCode}
                        </Link>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {truncateUrl(link.originalUrl, 48)}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-slate-900 dark:text-white">
                        {formatNumber(link.totalClicks)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Click Activity Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Click Activity</CardTitle>
          <CardDescription>Latest recorded click events (visitor IPs are never exposed).</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-44 w-full rounded-xl" />
          ) : !data?.recentClicks?.length ? (
            <EmptyState
              icon={MousePointerClick}
              title="No click events yet"
              description="Once visitors open your short links, click timestamps and device info appear here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="pb-3 pr-4">Link</th>
                    <th className="pb-3 pr-4">Referrer</th>
                    <th className="pb-3 pr-4">Browser</th>
                    <th className="pb-3 pr-4">OS</th>
                    <th className="pb-3 text-right">Clicked At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.recentClicks.map((click, idx) => (
                    <tr key={`${click.shortCode}-${click.clickedAt}-${idx}`}>
                      <td className="py-3 pr-4 font-medium text-indigo-600 dark:text-indigo-400">
                        <Link to={`/dashboard/analytics/${click.shortCode}`} className="hover:underline">
                          /{click.shortCode}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{click.referrer}</td>
                      <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{click.browser}</td>
                      <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{click.operatingSystem}</td>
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

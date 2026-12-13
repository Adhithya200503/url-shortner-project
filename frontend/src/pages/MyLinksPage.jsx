import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Link2,
  Pencil,
  PlusCircle,
  Power,
  Search,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { urlService } from '../services/urlService';
import { extractApiErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { formatDate, formatNumber, truncateUrl } from '../utils/formatters';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { CopyButton } from '../components/urls/CopyButton';
import { EditLinkModal } from '../components/urls/EditLinkModal';
import { DeleteLinkModal } from '../components/urls/DeleteLinkModal';

export function MyLinksPage() {
  const [linksData, setLinksData] = useState({
    content: [],
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const [editingLink, setEditingLink] = useState(null);
  const [deletingLink, setDeletingLink] = useState(null);

  const debouncedSearch = useDebounce(search, 350);

  const loadLinks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await urlService.getLinks({
        search: debouncedSearch,
        status: statusFilter,
        page,
        size: 10,
        sortBy,
        sortDir,
      });
      setLinksData(data);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to load links'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page, sortBy, sortDir]);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  const handleToggleStatus = async (link) => {
    setTogglingId(link.id);
    try {
      const updated = await urlService.updateStatus(link.id, !link.isActive);
      setLinksData((prev) => ({
        ...prev,
        content: prev.content.map((item) => (item.id === updated.id ? updated : item)),
      }));
      toast.success(updated.isActive ? 'Link activated' : 'Link deactivated');
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update link status'));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">My Links</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search, edit, toggle status, or view analytics for your shortened URLs.
          </p>
        </div>
        <Link to="/dashboard/create">
          <Button>
            <PlusCircle className="h-4 w-4" />
            <span>Create Link</span>
          </Button>
        </Link>
      </div>

      {/* Filters Bar */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              placeholder="Search by URL, short code, or alias..."
              aria-label="Search links"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              aria-label="Filter by status"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(0);
              }}
              aria-label="Sort by field"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="createdAt">Newest / Created</option>
              <option value="totalClicks">Total Clicks</option>
              <option value="expiresAt">Expiration</option>
              <option value="shortCode">Short Code</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortDir}
              onChange={(e) => {
                setSortDir(e.target.value);
                setPage(0);
              }}
              aria-label="Sort direction"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Links Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : linksData.content.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Link2}
              title={search || statusFilter !== 'ALL' ? 'No matching links found' : 'No short links created yet'}
              description={
                search || statusFilter !== 'ALL'
                  ? 'Try adjusting your search query or status filter.'
                  : 'Create your first short link to start sharing and tracking clicks.'
              }
              action={
                !search && statusFilter === 'ALL' ? (
                  <Link to="/dashboard/create">
                    <Button>Create First Link</Button>
                  </Link>
                ) : null
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">Short URL</th>
                    <th className="px-5 py-3.5">Original URL</th>
                    <th className="px-5 py-3.5">Created</th>
                    <th className="px-5 py-3.5 text-right">Clicks</th>
                    <th className="px-5 py-3.5">Expires</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {linksData.content.map((link) => (
                    <tr key={link.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <a
                          href={link.shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          <span>/{link.shortCode}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                      <td className="px-5 py-4 max-w-xs">
                        <span
                          title={link.originalUrl}
                          className="block truncate text-slate-600 dark:text-slate-300"
                        >
                          {truncateUrl(link.originalUrl, 48)}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                        {formatDate(link.createdAt)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-right font-semibold text-slate-900 dark:text-white">
                        {formatNumber(link.totalClicks)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                        {link.expiresAt ? formatDate(link.expiresAt) : 'Never'}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <Badge status={link.status} />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <CopyButton text={link.shortUrl} label="" variant="ghost" />
                          <Link
                            to={`/dashboard/analytics/${link.shortCode}`}
                            title="View analytics"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setEditingLink(link)}
                            title="Edit link"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={togglingId === link.id}
                            onClick={() => handleToggleStatus(link)}
                            title={link.isActive ? 'Deactivate link' : 'Activate link'}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                              link.isActive
                                ? 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10'
                                : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Power className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingLink(link)}
                            title="Delete link"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span>
                Showing page <strong>{linksData.page + 1}</strong> of{' '}
                <strong>{Math.max(linksData.totalPages, 1)}</strong> ({formatNumber(linksData.totalElements)} links)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={linksData.first}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={linksData.last}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <EditLinkModal
        link={editingLink}
        open={Boolean(editingLink)}
        onClose={() => setEditingLink(null)}
        onSaved={loadLinks}
      />

      <DeleteLinkModal
        link={deletingLink}
        open={Boolean(deletingLink)}
        onClose={() => setDeletingLink(null)}
        onDeleted={loadLinks}
      />
    </div>
  );
}

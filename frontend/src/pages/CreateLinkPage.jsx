import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, CheckCircle2, Clock, ExternalLink, Link2, PlusCircle, Sparkles, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { urlService } from '../services/urlService';
import { extractApiErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { formatDateTime, isValidHttpUrl, toUtcIsoFromLocalInput } from '../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/common/Card';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { CopyButton } from '../components/urls/CopyButton';

export function CreateLinkPage() {
  const location = useLocation();
  const [originalUrl, setOriginalUrl] = useState(location.state?.prefillUrl || '');
  const [customAlias, setCustomAlias] = useState('');
  const [expiresAtLocal, setExpiresAtLocal] = useState('');
  const [aliasStatus, setAliasStatus] = useState(null);
  const [checkingAlias, setCheckingAlias] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdLink, setCreatedLink] = useState(null);

  const debouncedAlias = useDebounce(customAlias.trim(), 400);

  useEffect(() => {
    let active = true;
    if (!debouncedAlias) {
      setAliasStatus(null);
      setCheckingAlias(false);
      return;
    }

    setCheckingAlias(true);
    urlService
      .checkAlias(debouncedAlias)
      .then((res) => {
        if (active) setAliasStatus(res);
      })
      .catch(() => {
        if (active) setAliasStatus(null);
      })
      .finally(() => {
        if (active) setCheckingAlias(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedAlias]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidHttpUrl(originalUrl)) {
      setError('Please enter a valid http:// or https:// URL');
      return;
    }

    const trimmedAlias = customAlias.trim();
    if (trimmedAlias && !/^[a-zA-Z0-9_-]{3,50}$/.test(trimmedAlias)) {
      setError('Custom alias must be 3–50 characters using letters, numbers, hyphens, or underscores');
      return;
    }

    const expiresAt = expiresAtLocal ? toUtcIsoFromLocalInput(expiresAtLocal) : null;
    if (expiresAt && new Date(expiresAt) <= new Date()) {
      setError('Expiration date must be in the future');
      return;
    }

    setSubmitting(true);
    try {
      const result = await urlService.createShortLink({
        originalUrl: originalUrl.trim(),
        customAlias: trimmedAlias || null,
        expiresAt,
      });
      setCreatedLink(result);
      toast.success('Short URL generated successfully!');
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to shorten URL');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setCreatedLink(null);
    setOriginalUrl('');
    setCustomAlias('');
    setExpiresAtLocal('');
    setAliasStatus(null);
    setError('');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Create Short Link</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Shorten any HTTP or HTTPS URL with an optional custom alias and UTC expiration date.
        </p>
      </div>

      {createdLink ? (
        <Card className="border-indigo-200 dark:border-indigo-500/30">
          <CardHeader>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
              <CardTitle>Short link is live</CardTitle>
            </div>
            <CardDescription>Share your link or track its performance in Analytics.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Generated Short URL
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={createdLink.shortUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-lg font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <span>{createdLink.shortUrl}</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
                <CopyButton text={createdLink.shortUrl} size="md" variant="primary" label="Copy URL" />
              </div>
              <p className="mt-3 break-all text-xs text-slate-500 dark:text-slate-400">
                Destination: {createdLink.originalUrl}
              </p>
              {createdLink.expiresAt && (
                <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                  Expires: {formatDateTime(createdLink.expiresAt)}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={handleReset}>
                <PlusCircle className="h-4 w-4" />
                <span>Create Another Link</span>
              </Button>
              <Link to={`/dashboard/analytics/${createdLink.shortCode}`}>
                <Button variant="outline">
                  <BarChart3 className="h-4 w-4" />
                  <span>View Analytics</span>
                </Button>
              </Link>
              <Link to="/dashboard/links">
                <Button variant="ghost">Manage All Links</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Link Details</CardTitle>
            <CardDescription>Configure your destination, custom slug, and expiration.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                id="create-original-url"
                label="Original URL *"
                type="url"
                placeholder="https://example.com/products/electronics/samsung-galaxy"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                leftIcon={<Link2 className="h-4 w-4" />}
                required
              />

              <div className="space-y-1.5">
                <Input
                  id="create-custom-alias"
                  label="Custom Alias (optional)"
                  type="text"
                  placeholder="e.g. spring-launch"
                  value={customAlias}
                  onChange={(e) => setCustomAlias(e.target.value)}
                  leftIcon={<Sparkles className="h-4 w-4" />}
                  helperText="Leave blank to auto-generate a unique 7-character Base62 code."
                />
                {customAlias.trim() && (
                  <div className="flex items-center gap-1.5 text-xs">
                    {checkingAlias ? (
                      <span className="text-slate-500 dark:text-slate-400">Checking availability...</span>
                    ) : aliasStatus ? (
                      aliasStatus.available ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {aliasStatus.message}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                          <XCircle className="h-3.5 w-3.5" />
                          {aliasStatus.message}
                        </span>
                      )
                    ) : null}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="create-expires-at"
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  <Clock className="h-4 w-4 text-slate-400" />
                  <span>Expiration Date & Time (optional)</span>
                </label>
                <input
                  id="create-expires-at"
                  type="datetime-local"
                  value={expiresAtLocal}
                  onChange={(e) => setExpiresAtLocal(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Converted automatically to UTC on save. Expired links stop redirecting immediately.
                </p>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <Link to="/dashboard/links">
                  <Button variant="outline">Cancel</Button>
                </Link>
                <Button type="submit" loading={submitting} size="lg">
                  Generate Short Link
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

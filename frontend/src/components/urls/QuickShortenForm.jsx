import { useState } from 'react';
import { ExternalLink, Link2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { urlService } from '../../services/urlService';
import { extractApiErrorMessage } from '../../services/api';
import { isValidHttpUrl } from '../../utils/formatters';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { CopyButton } from './CopyButton';

export function QuickShortenForm({ onCreated }) {
  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdLink, setCreatedLink] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidHttpUrl(originalUrl)) {
      setError('Please enter a valid http:// or https:// URL');
      return;
    }

    const trimmedAlias = customAlias.trim();
    if (trimmedAlias && !/^[a-zA-Z0-9_-]{3,50}$/.test(trimmedAlias)) {
      setError('Alias must be 3–50 characters (letters, numbers, hyphens, underscores)');
      return;
    }

    setSubmitting(true);
    try {
      const link = await urlService.createShortLink({
        originalUrl: originalUrl.trim(),
        customAlias: trimmedAlias || null,
        expiresAt: null,
      });
      setCreatedLink(link);
      setOriginalUrl('');
      setCustomAlias('');
      toast.success('Short link created!');
      onCreated?.(link);
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Could not shorten URL');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <Input
            id="quick-original-url"
            type="url"
            placeholder="https://example.com/your-long-destination-url"
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            leftIcon={<Link2 className="h-4 w-4" />}
            error={error}
          />
        </div>
        <div className="sm:col-span-3">
          <Input
            id="quick-custom-alias"
            type="text"
            placeholder="Custom alias (optional)"
            value={customAlias}
            onChange={(e) => setCustomAlias(e.target.value)}
          />
        </div>
        <div className="sm:col-span-3">
          <Button type="submit" loading={submitting} className="w-full">
            <Sparkles className="h-4 w-4" />
            <span>Shorten URL</span>
          </Button>
        </div>
      </form>

      {createdLink && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 dark:border-indigo-500/30 dark:bg-indigo-500/10">
          <div className="min-w-0">
            <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">Ready to share</p>
            <a
              href={createdLink.shortUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-300"
            >
              <span>{createdLink.shortUrl}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <CopyButton text={createdLink.shortUrl} />
        </div>
      )}
    </div>
  );
}

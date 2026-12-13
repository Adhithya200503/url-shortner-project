import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { urlService } from '../../services/urlService';
import { extractApiErrorMessage } from '../../services/api';
import { isValidHttpUrl, toDatetimeLocalValue, toUtcIsoFromLocalInput } from '../../utils/formatters';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';

export function EditLinkModal({ link, open, onClose, onSaved }) {
  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiresAtLocal, setExpiresAtLocal] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (link && open) {
      setOriginalUrl(link.originalUrl || '');
      setCustomAlias(link.customAlias || '');
      setExpiresAtLocal(toDatetimeLocalValue(link.expiresAt));
      setError('');
    }
  }, [link, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidHttpUrl(originalUrl)) {
      setError('Please enter a valid http:// or https:// destination URL');
      return;
    }

    const trimmedAlias = customAlias.trim();
    if (trimmedAlias && !/^[a-zA-Z0-9_-]{3,50}$/.test(trimmedAlias)) {
      setError('Custom alias must be 3–50 characters (letters, numbers, hyphens, underscores)');
      return;
    }

    const expiresAt = expiresAtLocal ? toUtcIsoFromLocalInput(expiresAtLocal) : null;

    setSaving(true);
    try {
      const updated = await urlService.updateLink(link.id, {
        originalUrl: originalUrl.trim(),
        customAlias: trimmedAlias || null,
        expiresAt,
      });
      toast.success('Link updated successfully');
      onSaved?.(updated);
      onClose?.();
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to update link');
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit Short Link"
      description="Update destination URL, custom alias, or expiration timestamp."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="edit-original-url"
          label="Destination URL"
          type="url"
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          required
        />
        <Input
          id="edit-custom-alias"
          label="Custom Alias (optional)"
          type="text"
          value={customAlias}
          onChange={(e) => setCustomAlias(e.target.value)}
          placeholder="Leave blank to use generated code"
          helperText="3–50 characters: letters, numbers, hyphens, and underscores."
        />
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="edit-expires-at" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Expiration Date (optional)
            </label>
            {expiresAtLocal && (
              <button
                type="button"
                onClick={() => setExpiresAtLocal('')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                Clear expiration
              </button>
            )}
          </div>
          <input
            id="edit-expires-at"
            type="datetime-local"
            value={expiresAtLocal}
            onChange={(e) => setExpiresAtLocal(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}

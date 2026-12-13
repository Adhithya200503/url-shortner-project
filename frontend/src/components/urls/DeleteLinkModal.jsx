import { useState } from 'react';
import toast from 'react-hot-toast';
import { urlService } from '../../services/urlService';
import { extractApiErrorMessage } from '../../services/api';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export function DeleteLinkModal({ link, open, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!link) return;
    setDeleting(true);
    try {
      await urlService.deleteLink(link.id);
      toast.success('Link deleted permanently');
      onDeleted?.(link.id);
      onClose?.();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete link'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Delete Short Link"
      description="This action permanently deletes the link and all recorded click analytics."
    >
      {link && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm dark:border-slate-800 dark:bg-slate-800/60">
          <p className="font-semibold text-slate-900 dark:text-white">{link.shortUrl}</p>
          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{link.originalUrl}</p>
        </div>
      )}
      <div className="mt-6 flex justify-end gap-2.5">
        <Button variant="outline" onClick={onClose} disabled={deleting}>
          Cancel
        </Button>
        <Button variant="danger" onClick={handleConfirm} loading={deleting}>
          Delete Link
        </Button>
      </div>
    </Modal>
  );
}

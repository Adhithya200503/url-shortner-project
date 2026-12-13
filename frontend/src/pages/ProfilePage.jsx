import { useEffect, useState } from 'react';
import { Calendar, Link2, Mail, MousePointerClick, Shield, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { extractApiErrorMessage } from '../services/api';
import { formatDate, formatNumber } from '../utils/formatters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/common/Card';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Skeleton } from '../components/common/Skeleton';

export function ProfilePage() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    userService
      .getProfile()
      .then((data) => {
        if (active) {
          setProfile(data);
          setName(data.name || '');
        }
      })
      .catch((err) => {
        toast.error(extractApiErrorMessage(err, 'Failed to load profile'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error('Full name must be at least 2 characters');
      return;
    }
    setSaving(true);
    try {
      const updated = await userService.updateProfile({ name: name.trim() });
      setProfile(updated);
      updateUser({ name: updated.name });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Profile</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          View your account details and update your display name.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white">
                  {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">{profile?.name}</CardTitle>
                    <Badge status="BRAND">{profile?.role}</Badge>
                  </div>
                  <CardDescription>{profile?.email}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 border-t border-slate-100 pt-5 dark:border-slate-800 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Member Since</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {formatDate(profile?.createdAt)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Total Links</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {formatNumber(profile?.totalLinks)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <MousePointerClick className="h-3.5 w-3.5" />
                  <span>Total Clicks</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {formatNumber(profile?.totalClicks)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Update Profile</CardTitle>
              <CardDescription>Changes take effect immediately across your workspace.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <Input
                  id="profile-name"
                  label="Full Name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  leftIcon={<User className="h-4 w-4" />}
                  required
                />
                <Input
                  id="profile-email"
                  label="Email Address"
                  type="email"
                  value={profile?.email || ''}
                  leftIcon={<Mail className="h-4 w-4" />}
                  disabled
                  helperText="Email address is used as your unique sign-in identifier."
                />
                <div className="flex items-center justify-between pt-2">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Shield className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    Role: {profile?.role}
                  </span>
                  <Button type="submit" loading={saving}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

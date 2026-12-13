import { Link, useNavigate } from 'react-router-dom';
import { Lock, LogOut, Moon, ShieldCheck, Sun, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/common/Card';
import { Button } from '../components/common/Button';

export function SettingsPage() {
  const { user, logout } = useAuth();
  const { isDark, setTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Signed out');
      navigate('/login');
    } catch {
      toast.error('Failed to sign out');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your appearance preferences, account access, and session security.
        </p>
      </div>

      {/* Account Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>Account</span>
          </CardTitle>
          <CardDescription>Signed in as {user?.email}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-600 dark:text-slate-300">
            Update your display name and review your link statistics on the Profile page.
          </div>
          <Link to="/dashboard/profile">
            <Button variant="outline">Manage Profile</Button>
          </Link>
        </CardContent>
      </Card>

      {/* Theme Preference */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose between light and dark workspace themes.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                !isDark
                  ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-500/10'
                  : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
              }`}
            >
              <Sun className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Light Mode</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Clean white & soft slate surfaces</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                isDark
                  ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-500/15'
                  : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
              }`}
            >
              <Moon className="h-5 w-5 text-indigo-500" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Dark Mode</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Reduced-glare slate workspace</p>
              </div>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Security Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>Security Information</span>
          </CardTitle>
          <CardDescription>Active protections applied to your LinkFlow account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <div>
              <p className="font-medium text-slate-900 dark:text-white">HttpOnly JWT Cookie Session</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Authentication tokens are stored in HttpOnly cookies rather than browser localStorage, paired with CSRF token verification.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="font-medium text-slate-900 dark:text-white">BCrypt Password Hashing & Ownership Enforcement</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Passwords are salted and hashed with BCrypt, and all link and analytics endpoints enforce strict user ownership.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Session Sign Out */}
      <Card className="border-rose-200 dark:border-rose-500/30">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Sign out of LinkFlow</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Clears your authentication cookie on this browser.
            </p>
          </div>
          <Button variant="danger" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  FolderKanban,
  Link2,
  Lock,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { isValidHttpUrl } from '../utils/formatters';
import { LinkFlowLogo } from '../components/common/LinkFlowLogo';
import { Button } from '../components/common/Button';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Custom Branded Aliases',
    description: 'Replace random strings with memorable, readable short slugs with live availability checks.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Click Analytics',
    description: 'Track daily click trends, top-performing URLs, referrers, browsers, and operating systems.',
  },
  {
    icon: Clock,
    title: 'UTC Link Expiration',
    description: 'Schedule exact expiration timestamps for campaigns and automatically block stale redirects.',
  },
  {
    icon: FolderKanban,
    title: 'Full Link Management',
    description: 'Search, filter, sort, edit destinations, toggle active status, or delete links in one place.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Authentication',
    description: 'Protected by BCrypt hashing, HttpOnly JWT cookies, CSRF protection, and strict ownership checks.',
  },
  {
    icon: Zap,
    title: 'Safe HTTP 302 Redirects',
    description: 'Validated destination URLs with strict HTTP/HTTPS enforcement and privacy-aware analytics.',
  },
];

const PRICING_TIERS = [
  {
    name: 'Starter',
    price: '$0',
    period: 'Free forever',
    description: 'Ideal for personal projects and everyday link sharing.',
    items: ['Unlimited standard short links', 'Custom aliases', '30-day click analytics', 'UTC expiration dates'],
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: 'per month (preview)',
    description: 'Built for creators and growing marketing teams.',
    items: ['90-day analytics retention', 'Detailed referrer & browser splits', 'Bulk link management', 'Priority redirect SLA'],
    highlighted: true,
  },
  {
    name: 'Team',
    price: '$49',
    period: 'per month (preview)',
    description: 'Designed for organizations managing high-volume campaigns.',
    items: ['Team workspaces & roles', 'Audit logging & security controls', 'Custom domain routing', 'Dedicated support'],
    highlighted: false,
  },
];

export function LandingPage() {
  const [heroUrl, setHeroUrl] = useState('');
  const [heroError, setHeroError] = useState('');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    setHeroError('');
    const trimmed = heroUrl.trim();
    if (!trimmed) {
      setHeroError('Paste a long URL to get started');
      return;
    }
    if (!isValidHttpUrl(trimmed)) {
      setHeroError('Please enter a valid http:// or https:// URL');
      return;
    }

    if (isAuthenticated) {
      navigate('/dashboard/create', { state: { prefillUrl: trimmed } });
    } else {
      toast('Sign in or create an account to shorten & track your link', { icon: '🔐' });
      navigate('/register', { state: { prefillUrl: trimmed } });
    }
  };

  return (
    <div id="home" className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#home" aria-label="LinkFlow Home">
            <LinkFlowLogo />
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#home" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Home
            </a>
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Features
            </a>
            <a href="#pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="md">
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="md">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="md">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-slate-50/70 py-20 dark:border-slate-900 dark:bg-slate-900/40 sm:py-28">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Lock className="h-3.5 w-3.5" />
            <span>Production-grade URL Management & Click Analytics</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
            Shorten Links. <span className="text-indigo-600 dark:text-indigo-400">Track Every Click.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            Transform unwieldy URLs into clean, branded short links. Monitor real-time click trends,
            enforce UTC expiration windows, and manage every campaign from one minimalist dashboard.
          </p>

          <form
            onSubmit={handleHeroSubmit}
            className="mx-auto mt-9 max-w-2xl rounded-2xl border border-slate-200 bg-white p-2 shadow-card dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex flex-1 items-center">
                <Link2 className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="url"
                  value={heroUrl}
                  onChange={(e) => setHeroUrl(e.target.value)}
                  placeholder="https://example.com/products/electronics/samsung-galaxy"
                  aria-label="Long URL to shorten"
                  className="h-11 w-full rounded-xl bg-transparent pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
                />
              </div>
              <Button type="submit" size="lg" className="shrink-0">
                Shorten URL
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
          {heroError && <p className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">{heroError}</p>}
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {isAuthenticated
              ? 'Signed in — submit to open the link builder with this destination prefilled.'
              : 'Account required to generate, manage, and track short links securely.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to={isAuthenticated ? '/dashboard' : '/register'}>
              <Button size="lg">
                {isAuthenticated ? 'Open Dashboard' : 'Start Free Account'}
              </Button>
            </Link>
            <a href="#features">
              <Button variant="outline" size="lg">
                Explore Features
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Workflow
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            How LinkFlow Works
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Paste your URL',
              desc: 'Enter any valid HTTP or HTTPS destination URL along with an optional custom alias and expiration date.',
            },
            {
              step: '02',
              title: 'Generate your short link',
              desc: 'LinkFlow creates a collision-safe Base62 code or validates your custom slug and stores it in PostgreSQL.',
            },
            {
              step: '03',
              title: 'Track its performance',
              desc: 'Share your short link anywhere and inspect daily clicks, browsers, operating systems, and referrers.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                {item.step}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-y border-slate-100 bg-slate-50/70 py-20 dark:border-slate-900 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Capabilities
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Everything you need for modern link management
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft transition-shadow hover:shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture / Platform Statistics Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-2xl border border-indigo-100 bg-indigo-600 px-6 py-10 text-white sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          <div>
            <p className="text-3xl font-extrabold">3.5 Trillion+</p>
            <p className="mt-1 text-sm text-indigo-100">Unique 7-char Base62 short codes</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold">HTTP 302</p>
            <p className="mt-1 text-sm text-indigo-100">Standards-compliant redirect path</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold">UTC Strict</p>
            <p className="mt-1 text-sm text-indigo-100">Consistent expiration enforcement</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold">Privacy First</p>
            <p className="mt-1 text-sm text-indigo-100">Zero raw IP exposure in analytics</p>
          </div>
        </div>
      </section>

      {/* Pricing Section (Informational Only) */}
      <section id="pricing" className="border-t border-slate-100 bg-slate-50/70 py-20 dark:border-slate-900 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Pricing Overview
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Simple, transparent plans
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Informational tier comparison. All core features in this LinkFlow workspace are available free upon sign up.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`flex flex-col rounded-2xl border p-6 shadow-soft ${
                  tier.highlighted
                    ? 'border-indigo-500 bg-white ring-1 ring-indigo-500 dark:bg-slate-900'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{tier.name}</h3>
                  {tier.highlighted && (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                      Popular
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{tier.price}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{tier.period}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{tier.description}</p>
                <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  {tier.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <Link to="/register">
                    <Button variant={tier.highlighted ? 'primary' : 'outline'} className="w-full">
                      Get Started
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <LinkFlowLogo size="sm" />
          <div className="flex items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
            <a href="#home" className="hover:text-slate-900 dark:hover:text-white">
              Home
            </a>
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white">
              Features
            </a>
            <a href="#pricing" className="hover:text-slate-900 dark:hover:text-white">
              Pricing
            </a>
            <Link to="/login" className="hover:text-slate-900 dark:hover:text-white">
              Login
            </Link>
          </div>
          <p className="text-xs text-slate-400">
            LinkFlow SaaS • Spring Boot 3 + React + PostgreSQL
          </p>
        </div>
      </footer>
    </div>
  );
}

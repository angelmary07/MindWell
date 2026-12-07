import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Database,
  LayoutDashboard,
  Leaf,
  Moon,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react';
import { InteractiveBreathPreview } from './components/InteractiveBreathPreview';
import { WaitlistForm } from './components/WaitlistForm';

interface PublicStats {
  membersCount: number;
  checkInsCount: number;
  journalsCount: number;
  mindfulMinutes: number;
  activePatterns: number;
}

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';
const APP_URL = (import.meta.env.VITE_APP_URL as string | undefined) || 'http://localhost:3000';
const ADMIN_URL = (import.meta.env.VITE_ADMIN_URL as string | undefined) || 'http://localhost:3002';

export default function App() {
  const [stats, setStats] = useState<PublicStats | null>(null);

  const loadStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/public/stats`);
      if (!res.ok) return;
      const data = (await res.json()) as PublicStats;
      setStats(data);
    } catch {
      // Keep fallback placeholders if database API is offline
    }
  };

  useEffect(() => {
    void loadStats();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-outline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <a href="#" className="inline-flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-xl bg-primary-container border border-outline flex items-center justify-center text-primary-deep">
              <Leaf className="w-5 h-5" />
            </span>
            <span className="font-[Poppins] text-base font-semibold tracking-widest text-on-surface">
              MINDNEST
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-on-surface-muted">
            <a href="#features" className="hover:text-on-surface transition-colors">
              Features
            </a>
            <a href="#architecture" className="hover:text-on-surface transition-colors">
              Architecture
            </a>
            <a href="#pricing" className="hover:text-on-surface transition-colors">
              Plans
            </a>
            <a href="#waitlist" className="hover:text-on-surface transition-colors">
              Early Access
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={ADMIN_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex min-h-[40px] px-3.5 py-2 rounded-xl border border-outline bg-surface-card text-xs font-medium text-on-surface hover:bg-surface-low transition-colors items-center gap-1.5"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Admin</span>
            </a>
            <a
              href={APP_URL}
              target="_blank"
              rel="noreferrer"
              className="min-h-[40px] px-4 py-2 rounded-xl bg-primary-deep text-white text-xs sm:text-sm font-medium hover:opacity-95 transition-opacity inline-flex items-center gap-1.5"
            >
              <span>Launch App</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-container border border-outline text-xs font-medium text-primary-deep">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Full-Stack Wellbeing Platform · Portfolio Edition</span>
              </div>

              <h1 className="font-[Poppins] text-4xl sm:text-5xl font-semibold leading-[1.15] text-on-surface text-balance">
                Your mind deserves a quieter digital sanctuary.
              </h1>

              <p className="text-base sm:text-lg text-on-surface-muted leading-relaxed max-w-xl">
                MindNest combines 60-second emotional check-ins, Web Audio breathing & soundscapes,
                private journaling, and gentle AI reflections — backed by a real relational database
                and operations console.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={APP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-primary-deep text-white text-sm font-medium hover:opacity-95 transition-opacity inline-flex items-center gap-2 shadow-sm"
                >
                  <span>Open Live App</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <a
                  href="#waitlist"
                  className="min-h-[48px] px-6 py-3 rounded-2xl border border-outline bg-surface-card text-sm font-medium text-on-surface hover:bg-surface-low transition-colors inline-flex items-center gap-2"
                >
                  <span>Join Early Access</span>
                </a>
              </div>

              {/* Live Database Stats Strip */}
              <div className="grid grid-cols-3 gap-3 pt-4">
                <div className="rounded-2xl bg-surface-card border border-outline p-4">
                  <p className="font-mono text-xl sm:text-2xl font-semibold text-on-surface">
                    {stats ? stats.checkInsCount : '4+'}
                  </p>
                  <p className="text-xs text-on-surface-muted mt-0.5">Mood check-ins</p>
                </div>
                <div className="rounded-2xl bg-surface-card border border-outline p-4">
                  <p className="font-mono text-xl sm:text-2xl font-semibold text-on-surface">
                    {stats ? `${stats.mindfulMinutes}m` : '26m'}
                  </p>
                  <p className="text-xs text-on-surface-muted mt-0.5">Mindful breath</p>
                </div>
                <div className="rounded-2xl bg-surface-card border border-outline p-4">
                  <p className="font-mono text-xl sm:text-2xl font-semibold text-on-surface">
                    {stats ? stats.activePatterns : '4'}
                  </p>
                  <p className="text-xs text-on-surface-muted mt-0.5">CMS cadences</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <InteractiveBreathPreview />
            </div>
          </div>
        </section>

        {/* Feature Sanctuary Grid */}
        <section id="features" className="bg-surface-low border-y border-outline py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium text-primary-deep uppercase tracking-wider">
                Four Mindful Pillars
              </p>
              <h2 className="font-[Poppins] text-2xl sm:text-3xl font-semibold text-on-surface">
                Designed without streaks, guilt, or notification noise.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-surface-card border border-outline p-6 sm:p-7 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-primary-container flex items-center justify-center text-primary-deep">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-[Poppins] text-lg font-semibold">Daily Emotional Check-ins</h3>
                <p className="text-sm text-on-surface-muted leading-relaxed">
                  Log how you feel in seconds across Calm, Grounded, Tender, Scattered, or Heavy —
                  with tailored guidance and an interactive 7-day sanctuary rhythm strip.
                </p>
              </div>

              <div className="rounded-3xl bg-surface-card border border-outline p-6 sm:p-7 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-secondary-container flex items-center justify-center text-emerald-900">
                  <Wind className="w-5 h-5" />
                </div>
                <h3 className="font-[Poppins] text-lg font-semibold">Guided Breathwork Studio</h3>
                <p className="text-sm text-on-surface-muted leading-relaxed">
                  Paced visual orb animations with Web Audio harmonic chimes for Box Breathing,
                  Evening 4-7-8, Coherent Balance, and custom Admin-published patterns.
                </p>
              </div>

              <div className="rounded-3xl bg-surface-card border border-outline p-6 sm:p-7 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-primary-container flex items-center justify-center text-primary-deep">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-[Poppins] text-lg font-semibold">Reflective Journal</h3>
                <p className="text-sm text-on-surface-muted leading-relaxed">
                  Curated rotating prompts, mood tagging, instant search, and full CRUD persistence
                  synced cleanly to your personal database record.
                </p>
              </div>

              <div className="rounded-3xl bg-surface-card border border-outline p-6 sm:p-7 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-night text-white flex items-center justify-center">
                  <Moon className="w-5 h-5" />
                </div>
                <h3 className="font-[Poppins] text-lg font-semibold">Evening Rest Sanctuary</h3>
                <p className="text-sm text-on-surface-muted leading-relaxed">
                  Real-time multi-layer Web Audio mixer (Soft Rain, Eucalyptus Wind, Singing Bowl,
                  Quiet Brook) paired with a sleep timer and 4-step somatic body scan.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* System Architecture Section for Company Demos */}
        <section id="architecture" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-primary-deep uppercase tracking-wider">
              System Architecture
            </p>
            <h2 className="font-[Poppins] text-2xl sm:text-3xl font-semibold text-on-surface">
              Built as a 4-pillar full-stack monorepo.
            </h2>
            <p className="text-sm text-on-surface-muted leading-relaxed">
              Every surface — user companion, marketing website, database API, and admin console —
              is cleanly isolated and communicates through typed REST endpoints.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                folder: 'app/',
                port: 'localhost:3000',
                title: 'User Companion',
                desc: 'React 19 + Vite + Web Audio + offline-resilient JWT sync & AI reflections.',
                icon: Leaf,
              },
              {
                folder: 'website/',
                port: 'localhost:3001',
                title: 'Marketing Site',
                desc: 'Public showcase fetching live stats and capturing waitlist leads to SQLite.',
                icon: Sparkles,
              },
              {
                folder: 'database/',
                port: 'localhost:4000',
                title: 'API + Prisma ORM',
                desc: 'Express + TypeScript + SQLite (PG-ready) + scrypt/JWT auth + Gemini insights.',
                icon: Database,
              },
              {
                folder: 'admin/',
                port: 'localhost:3002',
                title: 'Admin Console',
                desc: 'RBAC dashboard with KPI charts, user directory, CMS editor & waitlist CRM.',
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.folder}
                  className="rounded-3xl bg-surface-card border border-outline p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-primary-container text-primary-deep flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-surface-low border border-outline text-on-surface-muted">
                      {item.port}
                    </span>
                  </div>
                  <div>
                    <p className="font-mono text-xs font-semibold text-primary-deep">{item.folder}</p>
                    <h3 className="font-[Poppins] text-base font-semibold text-on-surface">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs text-on-surface-muted leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pricing / Plans */}
        <section id="pricing" className="bg-surface-low border-y border-outline py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-medium text-primary-deep uppercase tracking-wider">
                Transparent Access
              </p>
              <h2 className="font-[Poppins] text-2xl sm:text-3xl font-semibold text-on-surface">
                Simple plans that respect your calm.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  name: 'Sanctuary Free',
                  price: '$0',
                  period: 'forever',
                  features: [
                    'Unlimited daily mood check-ins',
                    'Box & Coherent breathing studio',
                    'Private local & cloud-synced journal',
                  ],
                  highlight: false,
                },
                {
                  name: 'MindNest+',
                  price: '$6',
                  period: '/ month',
                  features: [
                    'All CMS breathing cadences & prompts',
                    'Gemini-powered gentle reflections',
                    '4-layer Web Audio sleep soundscapes',
                  ],
                  highlight: true,
                },
                {
                  name: 'Teams & Studios',
                  price: '$18',
                  period: '/ seat',
                  features: [
                    'Dedicated Admin CMS & wellbeing trends',
                    'Custom team prompts & check-in cadences',
                    'PostgreSQL enterprise deployment',
                  ],
                  highlight: false,
                },
              ].map((tier) => (
                <div
                  key={tier.name}
                  className={`rounded-3xl p-6 sm:p-7 border space-y-5 ${
                    tier.highlight
                      ? 'bg-primary-container/60 border-primary-deep shadow-sm'
                      : 'bg-surface-card border-outline'
                  }`}
                >
                  <div>
                    <h3 className="font-[Poppins] text-lg font-semibold">{tier.name}</h3>
                    <div className="mt-2 flex items-baseline gap-1.5">
                      <span className="font-[Poppins] text-3xl font-semibold">{tier.price}</span>
                      <span className="text-xs text-on-surface-muted">{tier.period}</span>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-sm text-on-surface-muted">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-primary-deep shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#waitlist"
                    className={`w-full min-h-[44px] rounded-xl text-sm font-medium inline-flex items-center justify-center transition-opacity hover:opacity-90 ${
                      tier.highlight
                        ? 'bg-primary-deep text-white'
                        : 'bg-surface-low border border-outline text-on-surface'
                    }`}
                  >
                    Get Started
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Waitlist Section */}
        <section id="waitlist" className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-8">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <p className="text-xs font-medium text-primary-deep uppercase tracking-wider">
              Live Database Integration
            </p>
            <h2 className="font-[Poppins] text-2xl sm:text-3xl font-semibold text-on-surface">
              Join the MindNest Early Access list
            </h2>
            <p className="text-sm text-on-surface-muted">
              Submit this form to test real end-to-end persistence — leads appear immediately inside
              the Admin Console’s Waitlist CRM.
            </p>
          </div>
          <WaitlistForm onSuccess={loadStats} />
        </section>
      </main>

      <footer className="border-t border-outline py-8 bg-surface-card">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-on-surface-muted">
          <span>MindNest — Built as a 4-folder full-stack portfolio project.</span>
          <div className="flex items-center gap-5">
            <a href={APP_URL} target="_blank" rel="noreferrer" className="hover:text-on-surface">
              User App (:3000)
            </a>
            <a href={ADMIN_URL} target="_blank" rel="noreferrer" className="hover:text-on-surface">
              Admin Console (:3002)
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

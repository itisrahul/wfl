'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Search, Sun, Moon, Menu, X } from 'lucide-react';
import { SITE_NAME, HWT_URL, HWT_NAME } from '@/config/site';
import { ALL_POSTS } from '@/lib/posts';

const NAV: { label: string; href: string; highlight?: boolean }[] = [
  { label: 'Health',    href: '/health' },
  { label: 'Finance',   href: '/finance' },
  { label: 'Nutrition', href: '/nutrition' },
  { label: 'Lifestyle', href: '/lifestyle' },
  { label: '⭐ Score',  href: '/score', highlight: true },
  { label: 'About',     href: '/about' },
];

export function Navbar() {
  const [mob,  setMob]  = useState(false);
  const [srch, setSrch] = useState(false);
  const [q,    setQ]    = useState('');
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const iRef   = useRef<HTMLInputElement>(null);

  const results = q.trim().length > 1
    ? ALL_POSTS.filter(p =>
        p.title.toLowerCase().includes(q.toLowerCase()) ||
        p.tags.some(t => t.toLowerCase().includes(q.toLowerCase()))
      ).slice(0, 6)
    : [];

  useEffect(() => { if (srch) iRef.current?.focus(); }, [srch]);

  return (
    <header className="sticky top-0 z-50 bg-white/97 dark:bg-gray-950/97 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
      {/* HWT strip */}
      <div className="bg-gradient-to-r from-teal-600 to-teal-500 text-white text-xs text-center py-2 px-4">
        Free calculators on{' '}
        <a href={HWT_URL} target="_blank" rel="noopener noreferrer"
          className="font-bold underline underline-offset-2">{HWT_NAME}</a>
        {' '}— BMI, SIP, Loan, Retirement and 30+ more
      </div>

      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center h-16 gap-4">

          {/* Logo — matches screenshot exactly */}
          <Link href="/" className="flex items-center gap-2.5 mr-4 flex-shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-teal-700 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white font-extrabold text-base">W</span>
            </div>
            <div className="leading-none">
              <div className="font-bold text-sm text-gray-900 dark:text-gray-100">
                <span className="text-teal-600 dark:text-teal-400">Well</span><span className="text-amber-500 dark:text-amber-400">Fi</span><span className="text-gray-700 dark:text-gray-200">Lab</span>
              </div>
              <div className="text-[10px] text-gray-400 tracking-wide">Wellness · Finance</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center flex-1 gap-1">
            {NAV.map(n => (
              <Link key={n.href} href={n.href}
                className={n.highlight
                  ? 'px-3 py-2 text-sm font-bold text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/30 rounded-xl transition-all'
                  : 'px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all'
                }>
                {n.label}
              </Link>
            ))}
            <a href={HWT_URL} target="_blank" rel="noopener noreferrer"
              className="px-3 py-2 text-sm font-semibold text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/30 rounded-xl transition-all">
              {HWT_NAME} ↗
            </a>
          </nav>

          {/* Right: Plans button + search + theme */}
          <div className="flex items-center gap-2 ml-auto">
            <Link href="/plans"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all">
              📋 Plans
            </Link>
            <button onClick={() => setSrch(s => !s)}
              className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
              aria-label="Search">
              <Search className="w-5 h-5" />
            </button>
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button className="md:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              onClick={() => setMob(m => !m)}>
              {mob ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Search bar */}
        {srch && (
          <div className="pb-3 relative">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input ref={iRef} type="search" value={q} onChange={e => setQ(e.target.value)}
                placeholder="Search articles…"
                className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:border-teal-500 transition-all shadow-sm" />
              {q && <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><X className="w-4 h-4" /></button>}
            </div>
            {results.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xl z-50 overflow-hidden mt-1">
                {results.map(p => (
                  <button key={p.slug} onClick={() => { router.push(`/blog/${p.slug}`); setSrch(false); setQ(''); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 text-left border-b border-gray-100 dark:border-gray-800 last:border-0 transition-colors">
                    <span className="text-xl flex-shrink-0">{p.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{p.title}</p>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{p.excerpt}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 tag-${p.category}`}>{p.tag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile menu */}
      {mob && (
        <div className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950">
          {NAV.map(n => (
            <Link key={n.href} href={n.href} onClick={() => setMob(false)}
              className={n.highlight ? "block px-4 py-3 text-sm font-bold text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/20 border-b border-gray-50 dark:border-gray-900" : "block px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 border-b border-gray-50 dark:border-gray-900"}>
              {n.label}
            </Link>
          ))}
          <Link href="/plans" onClick={() => setMob(false)}
            className="block px-4 py-3 text-sm font-semibold text-teal-600 dark:text-teal-400">
            📋 View Plans
          </Link>
          <a href={HWT_URL} target="_blank" rel="noopener noreferrer"
            className="block px-4 py-3 text-sm font-semibold text-teal-600">
            🧮 {HWT_NAME} ↗
          </a>
        </div>
      )}
    </header>
  );
}

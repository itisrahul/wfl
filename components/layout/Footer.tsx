import Link from 'next/link';
import { SITE_NAME, HWT_URL, HWT_NAME } from '@/config/site';
import { ALL_POSTS } from '@/lib/posts';

const CATS = ['health','finance','nutrition','lifestyle'] as const;
const ICON: Record<string,string> = {health:'🌿',finance:'💰',nutrition:'🥗',lifestyle:'☀️'};

export function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400 mt-16">
      {/* HWT CTA */}
      <div className="bg-gradient-to-r from-teal-700 to-teal-600 py-10 px-4 text-center">
        <p className="text-white font-bold text-xl mb-2">Need a calculator?</p>
        <p className="text-teal-200 text-sm mb-5">Our sister site {HWT_NAME} has 36 free health and finance calculators.</p>
        <a href={HWT_URL} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-white text-teal-800 font-bold px-6 py-3 rounded-xl hover:shadow-lg transition-all text-sm">
          🧮 Open {HWT_NAME} ↗
        </a>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="font-bold text-white mb-2">
              <span className="text-teal-400">Well</span><span className="text-amber-400">Fi</span><span className="text-gray-300">Lab</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">Evidence-based health and finance guides. No jargon. No fluff.</p>
            <Link href="/plans" className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-3 py-2 rounded-lg transition-all">
              📋 View Plans
            </Link>
          </div>
          {/* Category columns */}
          {CATS.map(cat=>(
            <div key={cat}>
              <h3 className="text-white font-semibold mb-3 text-sm capitalize">{ICON[cat]} {cat}</h3>
              <ul className="space-y-2">
                {ALL_POSTS.filter(p=>p.category===cat).map(p=>(
                  <li key={p.slug}>
                    <Link href={`/blog/${p.slug}`} className="text-xs text-gray-500 hover:text-teal-400 transition-colors leading-relaxed block">{p.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
          <p>© {new Date().getFullYear()} {SITE_NAME} · Not medical or financial advice</p>
          <a href="https://healthwealthtools.com" target="_blank" rel="noopener noreferrer"
            className="text-teal-500 hover:text-teal-400 font-medium">
            🧮 Free Calculators on HealthWealthTools ↗
          </a>
          <div className="flex gap-4">
            <Link href="/about"          className="hover:text-gray-400">About</Link>
            <Link href="/contact"        className="hover:text-gray-400">Contact</Link>
            <Link href="/plans"          className="hover:text-teal-400">Plans</Link>
            <Link href="/privacy-policy" className="hover:text-gray-400">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

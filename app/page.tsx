import Link from 'next/link';
import { getByCategory } from '@/lib/posts';
import { HWT_URL, HWT_NAME } from '@/config/site';
import { PostCard } from '@/components/ui/PostCard';
import type { PostCategory } from '@/lib/types';

const CATEGORIES: { cat: PostCategory; label: string; icon: string }[] = [
  { cat:'health',    label:'Health',    icon:'💪' },
  { cat:'finance',   label:'Finance',   icon:'💰' },
  { cat:'nutrition', label:'Nutrition', icon:'🥗' },
  { cat:'lifestyle', label:'Lifestyle', icon:'🌿' },
];

// Old design: simple list, 4 posts, 2-col grid on desktop
function SectionRow({ cat, label, icon }: typeof CATEGORIES[0]) {
  const posts = getByCategory(cat).slice(0, 4);
  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold text-base text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <span>{icon}</span> {label}
        </h2>
        <Link href={`/${cat}`} className="text-xs text-teal-600 dark:text-teal-400 font-semibold hover:underline">
          All {label} →
        </Link>
      </div>
      <div className="space-y-2">
        {posts.map(p => <PostCard key={p.slug} post={p} />)}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="bg-gray-50 dark:bg-gray-950 min-h-screen">

      {/* Hero */}
      <section className="bg-gradient-to-br from-teal-700 via-teal-600 to-cyan-500 text-white">
        <div className="max-w-5xl mx-auto px-4 py-16 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-200 mb-3">Evidence-Based Guides</p>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
            A Better Life Starts Here.
          </h1>
          <p className="text-teal-100 text-lg mb-8 max-w-xl mx-auto leading-relaxed">
            Science-backed articles on wellness, nutrition, investing and personal finance.
            Free calculators on{' '}
            <a href={HWT_URL} target="_blank" rel="noopener noreferrer"
              className="font-bold underline underline-offset-2 hover:text-white">{HWT_NAME}</a>.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto">
            {CATEGORIES.map(({ cat, label, icon }) => (
              <Link key={cat} href={`/${cat}`}
                className="flex flex-col items-center gap-2 p-4 bg-white/15 hover:bg-white/25 rounded-2xl transition-all backdrop-blur-sm">
                <span className="text-3xl">{icon}</span>
                <span className="font-bold text-sm">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Score banner */}
      <div className="bg-gray-950 py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <Link href="/score"
            className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl hover:opacity-95 transition-all group"
            style={{ background:'linear-gradient(135deg,rgba(20,184,166,0.12),rgba(8,145,178,0.12))', border:'1px solid rgba(20,184,166,0.3)' }}>
            <div className="w-16 h-16 flex-shrink-0 flex items-center justify-center text-3xl rounded-2xl"
              style={{ background:'linear-gradient(135deg,#0d9488,#0891b2)', boxShadow:'0 0 24px rgba(13,148,136,0.35)' }}>⭐</div>
            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
                <span className="text-[10px] font-bold bg-teal-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wide">New</span>
                <span className="text-xs text-teal-400 font-semibold">WellFiLab Signature Feature</span>
              </div>
              <h2 className="text-xl font-black text-white mb-1">How Balanced Is Your Life?</h2>
              <p className="text-sm text-gray-400 leading-relaxed">24 questions · 6 life dimensions · Instant score + personalised action plan</p>
            </div>
            <span className="flex-shrink-0 px-5 py-2.5 bg-teal-500 group-hover:bg-teal-400 text-white font-bold rounded-xl text-sm transition-all">
              Get My Score →
            </span>
          </Link>
        </div>
      </div>

      {/* Article grid — old 2-col design, 4 per category */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {CATEGORIES.map(c => <SectionRow key={c.cat} {...c} />)}
        </div>

        {/* Plans CTA section */}
        <section className="mt-12 bg-gradient-to-br from-teal-600 to-cyan-500 rounded-3xl p-8 md:p-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                Get a personalised plan
              </h2>
              <p className="text-teal-100 leading-relaxed mb-6">
                Our experts create a custom diet or finance plan based on your specific goals, 
                starting from just $7/month. No forced signup — browse first.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/plans"
                  className="inline-flex items-center gap-2 bg-white text-teal-800 font-bold px-6 py-3 rounded-xl hover:shadow-lg transition-all text-sm">
                  View Plans & Pricing →
                </Link>
                <Link href="/plans"
                  className="inline-flex items-center gap-2 bg-white/20 text-white font-semibold px-5 py-3 rounded-xl hover:bg-white/30 transition-all text-sm border border-white/30">
                  From $7/month
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: '🥗', name: 'Diet Plan',    price: '$9/mo' },
                { icon: '💰', name: 'Finance Plan', price: '$12/mo' },
                { icon: '⭐', name: 'Bundle',       price: '$18/mo' },
              ].map(p => (
                <div key={p.name} className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl p-4 text-center">
                  <div className="text-3xl mb-2">{p.icon}</div>
                  <p className="text-white font-semibold text-xs mb-0.5">{p.name}</p>
                  <p className="text-teal-200 text-xs font-bold">{p.price}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

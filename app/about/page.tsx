import type { Metadata } from 'next';
import Link from 'next/link';
import { HWT_URL, HWT_NAME } from '@/config/site';
export const metadata: Metadata = { title: 'About WellFiLab' };
export default function AboutPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-14">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">About WellFiLab</h1>
      <div className="article-body font-reading">
        <p>WellFiLab publishes evidence-based articles on health and personal finance. Our goal is to give you the clearest explanation of complex topics so you can make better decisions.</p>
        <h2>What we cover</h2>
        <p>Health (weight loss, fitness, sleep), finance (investing, debt, retirement), nutrition (macros, diet science) and lifestyle (FIRE, habits, productivity).</p>
        <h2>Our sister site</h2>
        <p>Every article links to a free calculator on <a href={HWT_URL} target="_blank" rel="noopener noreferrer" className="text-teal-600 underline">{HWT_NAME}</a> — 36 free health and finance calculators.</p>
        <h2>Personalised plans</h2>
        <p>Beyond articles, we offer expert-crafted diet and finance plans starting from $7/month. <Link href="/plans" className="text-teal-600 underline">View plans →</Link></p>
      </div>
    </div>
  );
}
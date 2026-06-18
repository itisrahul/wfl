import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Contact — WellFiLab' };
export default function ContactPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-14">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Contact</h1>
      <p className="text-gray-500 mb-8 text-sm">Topic suggestion, error report, or plan query? We reply within 24 hours.</p>
      <div className="space-y-4">
        <div><label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Name</label><input type="text" placeholder="Your name" className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-teal-500 transition-all"/></div>
        <div><label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Email</label><input type="email" placeholder="you@example.com" className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-teal-500 transition-all"/></div>
        <div><label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Message</label><textarea rows={5} placeholder="Your message…" className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-teal-500 transition-all resize-none"/></div>
        <button className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3.5 rounded-xl transition-all text-sm">Send message</button>
      </div>
    </div>
  );
}
import type { Metadata } from 'next';
import { ArticleEditor } from './ArticleEditor';

export const metadata: Metadata = {
  title: 'Article Editor — WellFiLab',
  robots: { index: false, follow: false },
};

export default function EditorPage() {
  return (
    <div className="bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Article Editor</h1>
            <p className="text-xs text-gray-400 mt-0.5">Create and manage blog posts · Saves directly to project files</p>
          </div>
          <a href="/" className="text-xs text-teal-600 hover:underline">← Back to site</a>
        </div>
        <ArticleEditor />
      </div>
    </div>
  );
}

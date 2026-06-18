import type { Metadata } from 'next';
import { getByCategory } from '@/lib/posts';
import { CategoryPage } from '@/components/ui/CategoryPage';

export const metadata: Metadata = {
  title: 'Lifestyle Articles',
  description: 'Guides on financial mindset, stress management, habit formation and work-life balance.',
};

export default function LifestylePage() {
  const posts = getByCategory('lifestyle');
  return (
    <CategoryPage
      category="lifestyle"
      title="Lifestyle Articles"
      description="Guides on financial mindset, stress management, habit formation and work-life balance."
      gradient="from-purple-500 to-pink-500"
      posts={posts}
    />
  );
}

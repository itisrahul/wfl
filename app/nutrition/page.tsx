import type { Metadata } from 'next';
import { getByCategory } from '@/lib/posts';
import { CategoryPage } from '@/components/ui/CategoryPage';

export const metadata: Metadata = {
  title: 'Nutrition Articles',
  description: 'Science-backed guides on protein, macros, Indian diet, intermittent fasting and gut health.',
};

export default function NutritionPage() {
  const posts = getByCategory('nutrition');
  return (
    <CategoryPage
      category="nutrition"
      title="Nutrition Articles"
      description="Science-backed guides on protein, macros, Indian diet, intermittent fasting and gut health."
      gradient="from-green-500 to-emerald-500"
      posts={posts}
    />
  );
}

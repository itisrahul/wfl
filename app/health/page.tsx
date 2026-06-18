import type { Metadata } from 'next';
import { getByCategory } from '@/lib/posts';
import { CategoryPage } from '@/components/ui/CategoryPage';

export const metadata: Metadata = {
  title: 'Health Articles',
  description: 'Evidence-based guides on weight loss, sleep, fitness, BMI, body fat and more.',
};

export default function HealthPage() {
  const posts = getByCategory('health');
  return (
    <CategoryPage
      category="health"
      title="Health Articles"
      description="Evidence-based guides on weight loss, sleep, fitness, BMI, body fat and more."
      gradient="from-teal-600 to-cyan-500"
      posts={posts}
    />
  );
}

import type { Metadata } from 'next';
import { getByCategory } from '@/lib/posts';
import { CategoryPage } from '@/components/ui/CategoryPage';

export const metadata: Metadata = {
  title: 'Finance Articles',
  description: 'Practical guides on investing, SIP, compound interest, retirement and debt payoff.',
};

export default function FinancePage() {
  const posts = getByCategory('finance');
  return (
    <CategoryPage
      category="finance"
      title="Finance Articles"
      description="Practical guides on investing, SIP, compound interest, retirement and debt payoff."
      gradient="from-amber-500 to-orange-500"
      posts={posts}
    />
  );
}

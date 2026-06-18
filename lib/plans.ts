/**
 * plans.ts — Subscription plan definitions.
 *
 * HOW TO CONFIGURE:
 *   1. Set enabled: false to hide any plan from the pricing page
 *   2. Update prices, features, deliverables freely
 *   3. Add Stripe price IDs to .env.local after creating products in Stripe dashboard
 *
 * HOW TO ADD A NEW PLAN:
 *   Add a new object to the PLANS array below. It appears everywhere automatically.
 */

export interface Plan {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  gradient: string;      // Tailwind gradient classes for card header
  borderColor: string;   // Tailwind border class
  badgeColor: string;    // Tailwind bg class for "Most Popular" badge
  monthlyPrice: number;  // USD per month
  yearlyPrice: number;   // USD per month when billed yearly
  /** Stripe price IDs — add these after creating products in Stripe dashboard */
  stripePriceIds: {
    monthly: string;     // Set in .env.local as STRIPE_PRICE_{ID}_MONTHLY
    yearly: string;      // Set in .env.local as STRIPE_PRICE_{ID}_YEARLY
  };
  features: string[];
  deliverables: string[];
  highlight?: string;    // Badge text e.g. "Most Popular" — omit to hide badge
  category: 'health' | 'finance' | 'bundle';
  /** Set to false to hide this plan without deleting it */
  enabled: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'diet',
    enabled: true,
    name: 'Diet & Nutrition Plan',
    tagline: 'Personalised nutrition roadmap delivered to your inbox',
    icon: '🥗',
    gradient: 'from-teal-500 to-emerald-500',
    borderColor: 'border-teal-200 dark:border-teal-800',
    badgeColor: 'bg-teal-500',
    monthlyPrice: 9,
    yearlyPrice: 7,
    stripePriceIds: {
      monthly: '',  // → STRIPE_PRICE_DIET_MONTHLY in .env.local
      yearly:  '',  // → STRIPE_PRICE_DIET_YEARLY in .env.local
    },
    category: 'health',
    features: [
      'Personalised weekly meal plan based on your goals',
      'Macro targets calculated from your BMI & activity level',
      'Grocery shopping list each week',
      'Access to 50+ healthy recipes',
      'Monthly check-in & plan adjustment',
      'Email support within 24 hours',
    ],
    deliverables: [
      'Onboarding questionnaire within 5 minutes of subscribing',
      'Week 1 meal plan PDF within 48 hours',
      'Weekly updated plan delivered every Monday',
    ],
  },

  {
    id: 'finance',
    enabled: true,
    name: 'Personal Finance Plan',
    tagline: 'Your custom roadmap to financial independence',
    icon: '💰',
    gradient: 'from-amber-500 to-orange-500',
    borderColor: 'border-amber-200 dark:border-amber-800',
    badgeColor: 'bg-amber-500',
    monthlyPrice: 12,
    yearlyPrice: 9,
    stripePriceIds: {
      monthly: '',
      yearly:  '',
    },
    category: 'finance',
    highlight: 'Most Popular',
    features: [
      'Personalised budget plan based on your income & expenses',
      'Investment roadmap with SIP / fund recommendations',
      'Debt payoff strategy — avalanche or snowball',
      'Retirement corpus calculation with monthly savings target',
      'Tax-saving opportunities identified',
      'Monthly progress review & rebalancing advice',
    ],
    deliverables: [
      'Financial health questionnaire on sign-up',
      'Custom budget spreadsheet within 48 hours',
      'Monthly strategy email with specific action items',
    ],
  },

  {
    id: 'bundle',
    enabled: true,
    name: 'Health + Finance Bundle',
    tagline: 'Complete wellness — body and money — in one plan',
    icon: '⭐',
    gradient: 'from-purple-500 to-pink-500',
    borderColor: 'border-purple-200 dark:border-purple-800',
    badgeColor: 'bg-purple-500',
    monthlyPrice: 18,
    yearlyPrice: 14,
    stripePriceIds: {
      monthly: '',
      yearly:  '',
    },
    category: 'bundle',
    highlight: 'Best Value',
    features: [
      'Everything in Diet & Nutrition Plan',
      'Everything in Personal Finance Plan',
      'Integrated health + wealth goal tracking dashboard',
      'Priority email support within 12 hours',
      'Quarterly 30-min review session',
      'Access to private member community',
    ],
    deliverables: [
      'Combined onboarding questionnaire',
      'Both plans delivered within 48 hours',
      'Single monthly email covering health + finance progress',
    ],
  },
];

/** Returns only enabled plans */
export const getActivePlans = () => PLANS.filter(p => p.enabled);

/** Get plan by id — returns null if not found or disabled */
export const getPlan = (id: string) => PLANS.find(p => p.id === id && p.enabled) ?? null;

/** Get plan by id regardless of enabled status — for admin use */
export const getPlanAny = (id: string) => PLANS.find(p => p.id === id) ?? null;

// Subscription tier configuration for artists
export const SUBSCRIPTION_TIERS = {
  free: {
    name: 'Free',
    price: 0,
    artworkLimit: 1,
    features: [
      '1 public artwork piece',
      'Basic profile',
      'Access to job board',
      'Client messaging',
    ],
  },
  intermediate: {
    name: 'Intermediate',
    price: 9.99,
    artworkLimit: 5,
    features: [
      '5 public artwork pieces',
      'Enhanced profile visibility',
      'Priority job alerts',
      'Client messaging',
      'Portfolio analytics',
    ],
  },
  pro: {
    name: 'Pro',
    price: 24.99,
    artworkLimit: 20,
    features: [
      '20 public artwork pieces',
      'Premium profile badge',
      'Featured artist placement',
      'Priority job alerts',
      'Client messaging',
      'Advanced analytics',
      'Social media integration',
    ],
  },
} as const;

export type SubscriptionTier = keyof typeof SUBSCRIPTION_TIERS;

export function getArtworkLimit(tier: string): number {
  const normalizedTier = tier?.toLowerCase() as SubscriptionTier;
  return SUBSCRIPTION_TIERS[normalizedTier]?.artworkLimit || SUBSCRIPTION_TIERS.free.artworkLimit;
}

export function getTierName(tier: string): string {
  const normalizedTier = tier?.toLowerCase() as SubscriptionTier;
  return SUBSCRIPTION_TIERS[normalizedTier]?.name || SUBSCRIPTION_TIERS.free.name;
}

export function getTierPrice(tier: string): number {
  const normalizedTier = tier?.toLowerCase() as SubscriptionTier;
  return SUBSCRIPTION_TIERS[normalizedTier]?.price || 0;
}

export function getTierFeatures(tier: string): readonly string[] {
  const normalizedTier = tier?.toLowerCase() as SubscriptionTier;
  return SUBSCRIPTION_TIERS[normalizedTier]?.features || SUBSCRIPTION_TIERS.free.features;
}

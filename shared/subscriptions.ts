// Subscription tier configuration for artists
export const SUBSCRIPTION_TIERS = {
  free: {
    name: 'Free',
    price: 0,
    artworkLimit: 1,
    totalArtworkLimit: 10,
    featuredLimit: 0,
    features: [
      '1 public artwork piece',
      '10 total artworks',
      'Basic profile',
      'Access to job board',
      'Client messaging',
    ],
  },
  intermediate: {
    name: 'Intermediate',
    price: 9.99,
    artworkLimit: 5,
    totalArtworkLimit: 50,
    featuredLimit: 1,
    features: [
      '5 public artwork pieces',
      '50 total artworks',
      '1 featured artwork',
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
    totalArtworkLimit: 100,
    featuredLimit: 3,
    features: [
      '20 public artwork pieces',
      '100 total artworks',
      '3 featured artworks',
      'Premium profile badge',
      'Featured artist placement',
      'Priority job alerts',
      'Client messaging',
      'Advanced analytics',
      'Social media integration',
    ],
  },
  ultimate: {
    name: 'Ultimate',
    price: 199,
    artworkLimit: 100,
    totalArtworkLimit: 200,
    featuredLimit: 50,
    features: [
      '100 public artwork pieces',
      '200 total artworks',
      '50 featured artworks',
      'Ultimate profile badge',
      'Top featured artist placement',
      'Priority job alerts',
      'Client messaging',
      'Advanced analytics',
      'Social media integration',
      'Dedicated support',
      'Custom portfolio domain',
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

export function getTotalArtworkLimit(tier: string): number {
  const normalizedTier = tier?.toLowerCase() as SubscriptionTier;
  return SUBSCRIPTION_TIERS[normalizedTier]?.totalArtworkLimit || SUBSCRIPTION_TIERS.free.totalArtworkLimit;
}

export function getFeaturedLimit(tier: string): number {
  const normalizedTier = tier?.toLowerCase() as SubscriptionTier;
  return SUBSCRIPTION_TIERS[normalizedTier]?.featuredLimit || 0;
}

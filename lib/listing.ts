// Product Listing Settings defaults, shared by the admin panel defaults,
// the public settings API, and the storefront Top Picks section.
export const DEFAULT_LISTING_SETTINGS = {
  productsPerPage: 12,
  topPicksCount: 6,
  relatedCount: 6,
  reviewsPerProduct: 8,
  requireReviewApproval: true,
};

export function clampTopPicksCount(value: unknown): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return DEFAULT_LISTING_SETTINGS.topPicksCount;
  return Math.min(54, Math.max(1, n));
}

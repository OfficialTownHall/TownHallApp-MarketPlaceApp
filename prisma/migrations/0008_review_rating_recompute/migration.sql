-- Recompute stored product rating/reviewCount from APPROVED reviews so
-- moderation history can never leave stale ratings. Temporary sample
-- reviews are refreshed by `prisma db seed` (isSample rows only; genuine
-- customer reviews are preserved).
UPDATE `products` p
LEFT JOIN (
  SELECT `productId`, AVG(`rating`) AS avg_rating, COUNT(*) AS cnt
  FROM `reviews` WHERE `status` = 'APPROVED' GROUP BY `productId`
) r ON r.`productId` = p.`id`
SET p.`rating` = COALESCE(ROUND(r.avg_rating, 1), 0),
    p.`reviewCount` = COALESCE(r.cnt, 0);

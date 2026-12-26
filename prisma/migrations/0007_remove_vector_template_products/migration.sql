-- Remove the 27 template products whose featured images were vector /
-- designed browser-mockup illustrations instead of real photos. The
-- catalog is now the 45 plugins (all with real-photo featured images).
-- General template capability is untouched: ProductType.TEMPLATE, the
-- admin Add Template flow and seller template submissions all remain.
--
-- Customer history is preserved, never deleted:
--   * order_items / licenses productId becomes NULLable with
--     ON DELETE SET NULL, so orders and issued API keys survive.
--   * order_items gains productSlug/productTitle/productType snapshot
--     columns, backfilled from the product row before deletion, so
--     "what was bought" stays readable after the product is gone.
--     (licenses already snapshot productSlug + kind.)
--   * Dependent catalog rows (gallery images, FAQs, reviews incl. the
--     sample reviews) cascade-delete with the product, per their
--     existing ON DELETE CASCADE foreign keys.
-- The migration cannot fail on existing orders/licenses: the FKs are
-- relaxed and snapshots backfilled before any product row is deleted.
-- On a fresh database every statement is a no-op beyond the schema
-- change (the seed no longer creates these products).

-- 1. Snapshot columns on order_items, backfilled for all existing rows.
ALTER TABLE `order_items`
  ADD COLUMN `productSlug` VARCHAR(191) NULL,
  ADD COLUMN `productTitle` VARCHAR(191) NULL,
  ADD COLUMN `productType` VARCHAR(191) NULL;

UPDATE `order_items` oi
  JOIN `products` p ON p.`id` = oi.`productId`
  SET oi.`productSlug` = p.`slug`,
      oi.`productTitle` = p.`title`,
      oi.`productType` = CASE WHEN p.`type` = 'TEMPLATE' THEN 'Template' ELSE 'Plugin' END
  WHERE oi.`productSlug` IS NULL;

-- 2. Relax the product foreign keys: NULLable + ON DELETE SET NULL.
ALTER TABLE `order_items` DROP FOREIGN KEY `order_items_productId_fkey`;
ALTER TABLE `order_items` MODIFY `productId` INTEGER NULL;
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_productId_fkey`
  FOREIGN KEY (`productId`) REFERENCES `products`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `licenses` DROP FOREIGN KEY `licenses_productId_fkey`;
ALTER TABLE `licenses` MODIFY `productId` INTEGER NULL;
ALTER TABLE `licenses`
  ADD CONSTRAINT `licenses_productId_fkey`
  FOREIGN KEY (`productId`) REFERENCES `products`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. Delete the removed template products. Gallery/FAQ/review rows
--    cascade; order_items/licenses rows are kept with productId NULL.
DELETE FROM `products` WHERE `slug` IN (
  'member-owned-cooperative-pro',
  'rural-electric-coop',
  'mission-impact',
  'charity-gala-fundraising',
  'harbor-federal-member-portal',
  'youth-savings-club',
  'maple-grove-community',
  'condo-townhome-living',
  'city-of-riverton-civic',
  'county-services-portal',
  'willow-creek-health-alliance',
  'clinic-patient-community',
  'riverbend-school-district',
  'alumni-foundation',
  'northstar-tech-collective',
  'open-source-project-hub',
  'united-builders-trade',
  'professional-association-pro',
  'harvest-commons-cooperative',
  'community-action-network',
  'community-first-credit-union',
  'lakeside-estates-hoa',
  'township-borough-portal',
  'senior-care-community',
  'charter-school-community',
  'saas-user-community',
  'contractors-association-hub'
);

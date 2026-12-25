-- Admin-uploaded featured video (overrides the default plugin explainer
-- video on the product page) with an optional poster image. The featured
-- image is the poster when featuredVideoPoster is NULL.
ALTER TABLE `products` ADD COLUMN `featuredVideo` LONGTEXT NULL;
ALTER TABLE `products` ADD COLUMN `featuredVideoPoster` TEXT NULL;
-- Temporary sample reviews (45 plugins x 8, all 5 stars) are flagged so
-- every surface labels them sample instead of genuine customer reviews.
ALTER TABLE `reviews` ADD COLUMN `isSample` BOOLEAN NOT NULL DEFAULT false;
-- Write-a-Review submissions wait in moderation (status PENDING).
ALTER TABLE `reviews` ADD COLUMN `title` TEXT NULL;

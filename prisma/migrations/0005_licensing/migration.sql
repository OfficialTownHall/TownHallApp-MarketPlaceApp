-- Licensing: License + LicenseActivation (+ admin audit log), order
-- mode/Stripe ids, order-item quantity. The old plaintext
-- order_items.licenseKey column (seeded demo keys) is dropped on
-- purpose: API keys are now stored only as a SHA-256 hash plus an
-- AES-256-GCM encrypted panel copy (see lib/license-keys.ts).
ALTER TABLE `orders`
  ADD COLUMN `siteUrl` TEXT NULL,
  ADD COLUMN `discountCode` VARCHAR(191) NULL,
  ADD COLUMN `mode` ENUM('LIVE', 'TEST', 'DEMO') NOT NULL DEFAULT 'LIVE',
  ADD COLUMN `stripePaymentIntentId` VARCHAR(191) NULL,
  ADD COLUMN `stripeCustomerId` VARCHAR(191) NULL,
  ADD COLUMN `paidAt` DATETIME(3) NULL,
  ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
CREATE UNIQUE INDEX `orders_stripeSessionId_key` ON `orders`(`stripeSessionId`);
CREATE INDEX `orders_customerEmail_idx` ON `orders`(`customerEmail`);
CREATE INDEX `orders_stripePaymentIntentId_idx` ON `orders`(`stripePaymentIntentId`);

ALTER TABLE `order_items`
  DROP COLUMN `licenseKey`,
  ADD COLUMN `quantity` INTEGER NOT NULL DEFAULT 1;

CREATE TABLE `licenses` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `orderItemId` INTEGER NOT NULL,
  `productId` INTEGER NOT NULL,
  `userId` INTEGER NULL,
  `customerEmail` VARCHAR(191) NOT NULL,
  `kind` ENUM('TEMPLATE', 'PLUGIN') NOT NULL,
  `productSlug` VARCHAR(191) NOT NULL,
  `mode` ENUM('LIVE', 'TEST', 'DEMO') NOT NULL DEFAULT 'LIVE',
  `status` ENUM('ACTIVE', 'REVOKED', 'REFUNDED') NOT NULL DEFAULT 'ACTIVE',
  `keyHash` VARCHAR(191) NOT NULL,
  `keyLast4` VARCHAR(191) NOT NULL,
  `keyEncrypted` TEXT NOT NULL,
  `activationLimit` INTEGER NOT NULL DEFAULT 1,
  `issuedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `revokedAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `licenses_keyHash_key`(`keyHash`),
  INDEX `licenses_customerEmail_idx`(`customerEmail`),
  INDEX `licenses_productSlug_kind_idx`(`productSlug`, `kind`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `license_activations` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `licenseId` INTEGER NOT NULL,
  `siteUrl` TEXT NOT NULL,
  `siteHost` VARCHAR(191) NOT NULL,
  `version` VARCHAR(191) NULL,
  `activatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `lastVerifiedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `license_activations_licenseId_siteHost_key`(`licenseId`, `siteHost`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `license_audit_logs` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `licenseId` INTEGER NULL,
  `action` VARCHAR(191) NOT NULL,
  `actor` VARCHAR(191) NOT NULL DEFAULT 'admin',
  `detail` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `license_audit_logs_licenseId_idx`(`licenseId`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `licenses` ADD CONSTRAINT `licenses_orderItemId_fkey` FOREIGN KEY (`orderItemId`) REFERENCES `order_items`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `licenses` ADD CONSTRAINT `licenses_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `licenses` ADD CONSTRAINT `licenses_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `license_activations` ADD CONSTRAINT `license_activations_licenseId_fkey` FOREIGN KEY (`licenseId`) REFERENCES `licenses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `license_audit_logs` ADD CONSTRAINT `license_audit_logs_licenseId_fkey` FOREIGN KEY (`licenseId`) REFERENCES `licenses`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

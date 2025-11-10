CREATE TABLE `coupons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`storeId` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`titleEn` varchar(200),
	`description` text,
	`discountType` enum('percentage','fixed_amount','free_item') NOT NULL,
	`discountValue` int,
	`pointCost` int NOT NULL,
	`imageUrl` text,
	`validFrom` timestamp NOT NULL,
	`validUntil` timestamp NOT NULL,
	`maxRedemptions` int,
	`currentRedemptions` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `coupons_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pointHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`points` int NOT NULL,
	`type` enum('match_nearby','match_accepted','event_join','coupon_redeem','bonus') NOT NULL,
	`description` text,
	`relatedMatchId` int,
	`relatedEventId` int,
	`relatedCouponId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pointHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stores` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(200) NOT NULL,
	`nameEn` varchar(200),
	`category` varchar(100),
	`description` text,
	`address` text,
	`prefecture` varchar(50),
	`city` varchar(100),
	`latitude` decimal(10,7),
	`longitude` decimal(10,7),
	`imageUrl` text,
	`websiteUrl` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stores_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userCoupons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`couponId` int NOT NULL,
	`status` enum('active','used','expired') NOT NULL DEFAULT 'active',
	`redeemedAt` timestamp NOT NULL DEFAULT (now()),
	`usedAt` timestamp,
	`expiresAt` timestamp NOT NULL,
	`qrCode` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userCoupons_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userPoints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalPoints` int NOT NULL DEFAULT 0,
	`availablePoints` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userPoints_id` PRIMARY KEY(`id`),
	CONSTRAINT `userPoints_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
ALTER TABLE `matches` ADD `isNearby` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `matches` ADD `distance` decimal(10,2);--> statement-breakpoint
ALTER TABLE `profiles` ADD `prefecture` varchar(50);--> statement-breakpoint
ALTER TABLE `profiles` ADD `city` varchar(100);--> statement-breakpoint
ALTER TABLE `profiles` ADD `latitude` decimal(10,7);--> statement-breakpoint
ALTER TABLE `profiles` ADD `longitude` decimal(10,7);--> statement-breakpoint
ALTER TABLE `coupons` ADD CONSTRAINT `coupons_storeId_stores_id_fk` FOREIGN KEY (`storeId`) REFERENCES `stores`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pointHistory` ADD CONSTRAINT `pointHistory_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pointHistory` ADD CONSTRAINT `pointHistory_relatedMatchId_matches_id_fk` FOREIGN KEY (`relatedMatchId`) REFERENCES `matches`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pointHistory` ADD CONSTRAINT `pointHistory_relatedEventId_events_id_fk` FOREIGN KEY (`relatedEventId`) REFERENCES `events`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userCoupons` ADD CONSTRAINT `userCoupons_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userCoupons` ADD CONSTRAINT `userCoupons_couponId_coupons_id_fk` FOREIGN KEY (`couponId`) REFERENCES `coupons`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userPoints` ADD CONSTRAINT `userPoints_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;
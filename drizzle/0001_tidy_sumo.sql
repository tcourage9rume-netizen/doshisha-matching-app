CREATE TABLE `eventParticipants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventId` int NOT NULL,
	`userId` int NOT NULL,
	`status` enum('interested','confirmed','cancelled') NOT NULL DEFAULT 'interested',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `eventParticipants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text,
	`location` varchar(200),
	`eventDate` timestamp NOT NULL,
	`maxParticipants` int,
	`imageUrl` text,
	`relatedHobbyId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hobbies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nameJa` varchar(100) NOT NULL,
	`nameEn` varchar(100) NOT NULL,
	`category` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `hobbies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `matches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user1Id` int NOT NULL,
	`user2Id` int NOT NULL,
	`matchScore` int,
	`status` enum('pending','accepted','rejected') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `matches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`userType` enum('japanese','international') NOT NULL,
	`nationality` varchar(100),
	`bio` text,
	`bioEn` text,
	`bioZh` text,
	`bioKo` text,
	`bioEs` text,
	`bioFr` text,
	`profileImageUrl` text,
	`languagesSpoken` json,
	`languagesLearning` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `translationCache` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sourceText` text NOT NULL,
	`sourceLang` varchar(10) NOT NULL,
	`targetLang` varchar(10) NOT NULL,
	`translatedText` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `translationCache_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userHobbies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`hobbyId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userHobbies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `eventParticipants` ADD CONSTRAINT `eventParticipants_eventId_events_id_fk` FOREIGN KEY (`eventId`) REFERENCES `events`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `eventParticipants` ADD CONSTRAINT `eventParticipants_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `events` ADD CONSTRAINT `events_creatorId_users_id_fk` FOREIGN KEY (`creatorId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `events` ADD CONSTRAINT `events_relatedHobbyId_hobbies_id_fk` FOREIGN KEY (`relatedHobbyId`) REFERENCES `hobbies`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `matches` ADD CONSTRAINT `matches_user1Id_users_id_fk` FOREIGN KEY (`user1Id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `matches` ADD CONSTRAINT `matches_user2Id_users_id_fk` FOREIGN KEY (`user2Id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `profiles` ADD CONSTRAINT `profiles_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userHobbies` ADD CONSTRAINT `userHobbies_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userHobbies` ADD CONSTRAINT `userHobbies_hobbyId_hobbies_id_fk` FOREIGN KEY (`hobbyId`) REFERENCES `hobbies`(`id`) ON DELETE cascade ON UPDATE no action;
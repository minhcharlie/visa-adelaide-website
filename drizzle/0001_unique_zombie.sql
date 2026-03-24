CREATE TABLE `event_rsvps` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventId` int NOT NULL,
	`userId` int NOT NULL,
	`status` enum('going','interested','not_going') NOT NULL DEFAULT 'going',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `event_rsvps_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`description` text NOT NULL,
	`eventType` enum('social','academic','career','cultural','sports','other') NOT NULL DEFAULT 'social',
	`imageUrl` text,
	`location` varchar(500),
	`startDate` timestamp NOT NULL,
	`endDate` timestamp,
	`maxAttendees` int,
	`authorId` int,
	`status` enum('upcoming','ongoing','completed','cancelled') NOT NULL DEFAULT 'upcoming',
	`featured` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fb_sync_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupName` varchar(300) NOT NULL,
	`groupUrl` text,
	`syncType` enum('housing','jobs','events','general') NOT NULL DEFAULT 'general',
	`postsFound` int DEFAULT 0,
	`postsImported` int DEFAULT 0,
	`status` enum('running','completed','failed') NOT NULL DEFAULT 'running',
	`errorMessage` text,
	`syncedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fb_sync_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `housing_listings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`description` text NOT NULL,
	`propertyType` enum('room','studio','apartment','house','shared') NOT NULL DEFAULT 'room',
	`pricePerWeek` int NOT NULL,
	`suburb` varchar(200) NOT NULL,
	`address` text,
	`bedrooms` int DEFAULT 1,
	`bathrooms` int DEFAULT 1,
	`imageUrls` json DEFAULT ('[]'),
	`contactName` varchar(200) NOT NULL,
	`contactPhone` varchar(50),
	`contactEmail` varchar(320),
	`authorId` int,
	`status` enum('pending','approved','rejected','expired') NOT NULL DEFAULT 'pending',
	`featured` boolean NOT NULL DEFAULT false,
	`availableFrom` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `housing_listings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `job_listings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`company` varchar(300),
	`description` text NOT NULL,
	`jobType` enum('full_time','part_time','casual','internship','volunteer') NOT NULL DEFAULT 'part_time',
	`location` varchar(300),
	`salary` varchar(200),
	`contactInfo` text,
	`sourceType` enum('manual','facebook_sync','external') NOT NULL DEFAULT 'manual',
	`sourceUrl` text,
	`sourcePostId` varchar(200),
	`authorId` int,
	`status` enum('active','expired','removed') NOT NULL DEFAULT 'active',
	`tags` json DEFAULT ('[]'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `job_listings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `news_articles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`slug` varchar(500) NOT NULL,
	`summary` text,
	`content` text NOT NULL,
	`category` enum('visa_policy','scholarship','university','community','event','general') NOT NULL DEFAULT 'general',
	`imageUrl` text,
	`authorId` int,
	`status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
	`featured` boolean NOT NULL DEFAULT false,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `news_articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `news_articles_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `avatarUrl` text;
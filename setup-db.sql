-- VISA Adelaide Portal - Database Setup
-- Run this once: mysql -u root < setup-db.sql
-- ==========================================

CREATE DATABASE IF NOT EXISTS visa_adelaide CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE visa_adelaide;

-- ─── Users ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `users` (
  `id` int AUTO_INCREMENT NOT NULL,
  `openId` varchar(64) NOT NULL,
  `username` varchar(100),
  `passwordHash` varchar(128),
  `salt` varchar(64),
  `name` text,
  `email` varchar(320),
  `loginMethod` varchar(64),
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  `avatarUrl` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `lastSignedIn` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(`id`),
  UNIQUE KEY `users_openId_unique` (`openId`),
  UNIQUE KEY `users_username_unique` (`username`)
);

-- ─── News Articles ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `news_articles` (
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
  `publishedAt` timestamp NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY(`id`),
  UNIQUE KEY `news_articles_slug_unique` (`slug`)
);

-- ─── Housing Listings ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `housing_listings` (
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
  `availableFrom` timestamp NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY(`id`)
);

-- ─── Job Listings ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `job_listings` (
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
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY(`id`)
);

-- ─── Events ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `events` (
  `id` int AUTO_INCREMENT NOT NULL,
  `title` varchar(500) NOT NULL,
  `description` text NOT NULL,
  `eventType` enum('social','academic','career','cultural','sports','other') NOT NULL DEFAULT 'social',
  `imageUrl` text,
  `location` varchar(500),
  `startDate` timestamp NOT NULL,
  `endDate` timestamp NULL,
  `maxAttendees` int,
  `authorId` int,
  `status` enum('upcoming','ongoing','completed','cancelled') NOT NULL DEFAULT 'upcoming',
  `featured` boolean NOT NULL DEFAULT false,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY(`id`)
);

-- ─── Event RSVPs ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `event_rsvps` (
  `id` int AUTO_INCREMENT NOT NULL,
  `eventId` int NOT NULL,
  `userId` int NOT NULL,
  `status` enum('going','interested','not_going') NOT NULL DEFAULT 'going',
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY(`id`)
);

-- ─── Facebook Sync Logs ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `fb_sync_logs` (
  `id` int AUTO_INCREMENT NOT NULL,
  `groupName` varchar(300) NOT NULL,
  `groupUrl` text,
  `syncType` enum('housing','jobs','events','general') NOT NULL DEFAULT 'general',
  `postsFound` int DEFAULT 0,
  `postsImported` int DEFAULT 0,
  `status` enum('running','completed','failed') NOT NULL DEFAULT 'running',
  `errorMessage` text,
  `syncedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(`id`)
);

SELECT 'Database visa_adelaide created successfully with all tables!' AS result;

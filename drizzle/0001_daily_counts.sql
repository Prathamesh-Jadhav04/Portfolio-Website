CREATE TABLE `daily` (
	`day` text PRIMARY KEY NOT NULL,
	`home` integer DEFAULT 0 NOT NULL,
	`recruiter` integer DEFAULT 0 NOT NULL,
	`resume` integer DEFAULT 0 NOT NULL,
	`accepted` integer DEFAULT 0 NOT NULL,
	`failed` integer DEFAULT 0 NOT NULL
);

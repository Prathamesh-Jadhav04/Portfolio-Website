CREATE TABLE `inquiries` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`message` text NOT NULL,
	`received_at` integer NOT NULL
);

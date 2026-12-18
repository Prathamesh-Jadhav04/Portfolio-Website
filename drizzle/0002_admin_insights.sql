CREATE TABLE `activity` (
	`bucket` text NOT NULL,
	`kind` text NOT NULL,
	`label` text NOT NULL,
	`hits` integer DEFAULT 1 NOT NULL,
	PRIMARY KEY(`bucket`, `kind`, `label`)
);
--> statement-breakpoint
CREATE TABLE `inbox_state` (
	`id` integer PRIMARY KEY NOT NULL,
	`status` text NOT NULL,
	FOREIGN KEY (`id`) REFERENCES `inquiries`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);

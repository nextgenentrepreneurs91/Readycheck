ALTER TABLE `deployments` MODIFY COLUMN `resources` json;--> statement-breakpoint
ALTER TABLE `deployments` MODIFY COLUMN `risks` json;--> statement-breakpoint
ALTER TABLE `roles` MODIFY COLUMN `verificationQuestions` json;--> statement-breakpoint
ALTER TABLE `verificationAttempts` MODIFY COLUMN `responses` json;
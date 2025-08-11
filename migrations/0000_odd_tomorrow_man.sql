-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TABLE "users" (
	"username" varchar(255) NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"password" text NOT NULL,
	"first_name" varchar(255) NOT NULL,
	"last_name" varchar(255) NOT NULL,
	"role" varchar(50) DEFAULT 'secretary' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "clients" (

);
--> statement-breakpoint
CREATE TABLE "cases" (

);
--> statement-breakpoint
CREATE TABLE "documents" (

);
--> statement-breakpoint
CREATE TABLE "tasks" (

);
--> statement-breakpoint
CREATE TABLE "audit_log" (

);

*/
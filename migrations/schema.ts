import { pgTable, varchar, serial, text, boolean, timestamp } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const users = pgTable("users", {
	username: varchar({ length: 255 }).notNull(),
	id: serial().primaryKey().notNull(),
	email: varchar({ length: 255 }).notNull(),
	password: text().notNull(),
	firstName: varchar("first_name", { length: 255 }).notNull(),
	lastName: varchar("last_name", { length: 255 }).notNull(),
	role: varchar({ length: 50 }).default('secretary').notNull(),
	isActive: boolean("is_active").default(true).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const clients = pgTable("clients", {
});

export const cases = pgTable("cases", {
});

export const documents = pgTable("documents", {
});

export const tasks = pgTable("tasks", {
});

export const auditLog = pgTable("audit_log", {
});

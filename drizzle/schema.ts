import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role field to distinguish coordinators from volunteers.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Deployments table - stores deployment plans created by coordinators
 */
export const deployments = mysqlTable("deployments", {
  id: int("id").autoincrement().primaryKey(),
  coordinatorId: int("coordinatorId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 255 }).notNull(),
  objective: text("objective").notNull(),
  teamSize: int("teamSize").notNull(),
  resources: json("resources"),
  risks: json("risks"),
  status: mysqlEnum("status", ["planning", "ready", "in_progress", "completed", "cancelled"]).default("planning").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
});

export type Deployment = typeof deployments.$inferSelect;
export type InsertDeployment = typeof deployments.$inferInsert;

/**
 * Roles table - stores role definitions for each deployment
 */
export const roles = mysqlTable("roles", {
  id: int("id").autoincrement().primaryKey(),
  deploymentId: int("deploymentId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  instructions: text("instructions").notNull(),
  isCritical: boolean("isCritical").default(false).notNull(),
  verificationQuestions: json("verificationQuestions"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Role = typeof roles.$inferSelect;
export type InsertRole = typeof roles.$inferInsert;

/**
 * Volunteers table - stores volunteer assignments to roles
 */
export const volunteers = mysqlTable("volunteers", {
  id: int("id").autoincrement().primaryKey(),
  deploymentId: int("deploymentId").notNull(),
  roleId: int("roleId").notNull(),
  userId: int("userId"),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  verificationStatus: mysqlEnum("verificationStatus", ["not_verified", "needs_attention", "verified"]).default("not_verified").notNull(),
  verificationScore: decimal("verificationScore", { precision: 5, scale: 2 }).default("0"),
  assignedAt: timestamp("assignedAt").defaultNow().notNull(),
  verifiedAt: timestamp("verifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Volunteer = typeof volunteers.$inferSelect;
export type InsertVolunteer = typeof volunteers.$inferInsert;

/**
 * Verification attempts table - stores individual verification responses
 */
export const verificationAttempts = mysqlTable("verificationAttempts", {
  id: int("id").autoincrement().primaryKey(),
  volunteerId: int("volunteerId").notNull(),
  roleId: int("roleId").notNull(),
  deploymentId: int("deploymentId").notNull(),
  responses: json("responses"),
  score: decimal("score", { precision: 5, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["not_verified", "needs_attention", "verified"]).notNull(),
  feedback: text("feedback"),
  attemptNumber: int("attemptNumber").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type VerificationAttempt = typeof verificationAttempts.$inferSelect;
export type InsertVerificationAttempt = typeof verificationAttempts.$inferInsert;

/**
 * Chat messages table - stores conversation history for deployment planning
 */
export const chatMessages = mysqlTable("chatMessages", {
  id: int("id").autoincrement().primaryKey(),
  deploymentId: int("deploymentId"),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["user", "assistant", "system"]).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

/**
 * Notifications table - stores notifications for coordinators and volunteers
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  deploymentId: int("deploymentId"),
  volunteerId: int("volunteerId"),
  type: mysqlEnum("type", ["verification_failed", "verification_passed", "all_verified", "deployment_ready", "role_updated"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

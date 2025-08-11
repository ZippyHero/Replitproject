import { sql } from 'drizzle-orm';
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Admin actions audit log
export const adminActions = pgTable("admin_actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminId: varchar("admin_id").notNull(), // references users.id
  action: varchar("action").notNull(), // 'ban_user', 'remove_content', 'approve_content', etc.
  targetType: varchar("target_type").notNull(), // 'user', 'job', 'portfolio', 'message'
  targetId: varchar("target_id").notNull(),
  reason: text("reason"),
  details: text("details"), // JSON string with additional context
  createdAt: timestamp("created_at").defaultNow(),
});

// Content moderation queue
export const moderationQueue = pgTable("moderation_queue", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contentType: varchar("content_type").notNull(), // 'job', 'portfolio', 'message', 'profile'
  contentId: varchar("content_id").notNull(),
  reportedBy: varchar("reported_by"), // user who reported, null for AI detection
  moderatorId: varchar("moderator_id"), // assigned moderator
  status: varchar("status").default("pending").notNull(), // 'pending', 'approved', 'rejected', 'removed'
  violationType: varchar("violation_type"), // from AI moderation
  aiConfidence: varchar("ai_confidence"), // AI confidence score as string
  moderatorNotes: text("moderator_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

// User reports and violations
export const userViolations = pgTable("user_violations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // references users.id
  violationType: varchar("violation_type").notNull(), // 'harmful_content', 'ai_generated', etc.
  severity: varchar("severity").notNull(), // 'warning', 'suspension', 'ban'
  description: text("description").notNull(),
  evidenceUrl: varchar("evidence_url"), // link to reported content
  actionTaken: varchar("action_taken"), // 'warning_sent', 'content_removed', 'user_banned'
  expiresAt: timestamp("expires_at"), // for temporary suspensions
  createdBy: varchar("created_by").notNull(), // admin/moderator who created this
  createdAt: timestamp("created_at").defaultNow(),
});

// Site content management
export const siteContent = pgTable("site_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: varchar("key").unique().notNull(), // 'rules_content', 'about_content', etc.
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  isPublished: boolean("is_published").default(true),
  lastEditedBy: varchar("last_edited_by").notNull(), // admin who last edited
  version: varchar("version").default("1.0"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Admin permissions
export const adminPermissions = pgTable("admin_permissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // references users.id
  permission: varchar("permission").notNull(), // 'user_management', 'content_moderation', 'site_management'
  grantedBy: varchar("granted_by").notNull(), // admin who granted permission
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema types
export type AdminAction = typeof adminActions.$inferSelect;
export type InsertAdminAction = typeof adminActions.$inferInsert;

export type ModerationQueueItem = typeof moderationQueue.$inferSelect;
export type InsertModerationQueueItem = typeof moderationQueue.$inferInsert;

export type UserViolation = typeof userViolations.$inferSelect;
export type InsertUserViolation = typeof userViolations.$inferInsert;

export type SiteContent = typeof siteContent.$inferSelect;
export type InsertSiteContent = typeof siteContent.$inferInsert;

export type AdminPermission = typeof adminPermissions.$inferSelect;
export type InsertAdminPermission = typeof adminPermissions.$inferInsert;

// Zod schemas for validation
export const insertAdminActionSchema = createInsertSchema(adminActions);
export const insertModerationQueueSchema = createInsertSchema(moderationQueue);
export const insertUserViolationSchema = createInsertSchema(userViolations);
export const insertSiteContentSchema = createInsertSchema(siteContent);
export const insertAdminPermissionSchema = createInsertSchema(adminPermissions);
import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - mandatory for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  password: varchar("password"), // Optional - for email/password auth, null for OIDC users
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  userTypes: varchar("user_types").array().notNull().default(sql`ARRAY[]::varchar[]`), // ['artist', 'employer', 'client']
  role: varchar("role").default("user").notNull(), // 'user', 'admin', 'moderator'
  isVerified: boolean("is_verified").default(false),
  isActive: boolean("is_active").default(true).notNull(),
  verificationToken: varchar("verification_token"),
  verificationTokenExpiry: timestamp("verification_token_expiry"),
  // Revenue Features
  subscriptionTier: varchar("subscription_tier").default("free"), // 'free', 'pro', 'enterprise'
  subscriptionEndDate: timestamp("subscription_end_date"),
  badgeSlots: integer("badge_slots").default(3), // Number of badges user can display
  bannerSlot: boolean("banner_slot").default(false), // Premium banner space access
  featuredListingCredits: integer("featured_listing_credits").default(0), // Credits for promoting posts/profiles
  themePreference: varchar("theme_preference").default("light"), // 'light' or 'dark'
  // Image protection settings
  enableWatermark: boolean("enable_watermark").default(false),
  watermarkText: varchar("watermark_text"),
  watermarkPosition: varchar("watermark_position").default("bottom-right"),
  phoneNumber: varchar("phone_number"),
  phoneVerified: boolean("phone_verified").default(false),
  deletedAt: timestamp("deleted_at"),
  deleteReason: text("delete_reason"),
  lastLoginAt: timestamp("last_login_at"),
  loginCount: integer("login_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Artist profiles
export const artistProfiles = pgTable("artist_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  displayName: varchar("display_name").notNull(),
  specialty: varchar("specialty").notNull(), // 'digital_art', 'traditional_art', 'music', 'video', etc.
  bio: text("bio"),
  location: varchar("location"),
  experience: varchar("experience"), // 'beginner', 'intermediate', 'expert'
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }),
  availability: varchar("availability"), // 'full_time', 'part_time', 'project_based'
  skills: text("skills").array(), // array of skill tags
  socialLinks: jsonb("social_links"), // {website, instagram, behance, etc}
  // Revenue Features
  activeBadges: jsonb("active_badges"), // Array of badge IDs currently displayed
  bannerImageUrl: varchar("banner_image_url"), // Premium banner image
  featuredUntil: timestamp("featured_until"), // When featured promotion expires
  profileBoosts: integer("profile_boosts").default(0), // Remaining boost credits
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Portfolio items
export const portfolioItems = pgTable("portfolio_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  artistProfileId: varchar("artist_profile_id").notNull().references(() => artistProfiles.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  description: text("description"),
  imageUrl: varchar("image_url").notNull(),
  category: varchar("category").notNull(),
  isPublic: boolean("is_public").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Job postings
export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employerId: varchar("employer_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  company: varchar("company").notNull(),
  location: varchar("location"),
  jobType: varchar("job_type").notNull(), // 'full_time', 'part_time', 'contract', 'project_based'
  category: varchar("category").notNull(), // 'illustration', 'logo_design', 'character_design', 'concept_art', '3d_modeling', 'animation', 'photography', 'music', 'video_editing', 'web_design', 'motion_graphics', 'other'
  experienceLevel: varchar("experience_level"), // 'entry', 'mid', 'senior'
  budget: jsonb("budget"), // {min: number, max: number, currency: string, type: 'hourly'|'project'}
  skills: text("skills").array(),
  requirements: text("requirements"),
  isActive: boolean("is_active").default(true),
  applicationsCount: integer("applications_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Job applications
export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: 'cascade' }),
  artistId: varchar("artist_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  coverLetter: text("cover_letter"),
  proposedRate: decimal("proposed_rate", { precision: 10, scale: 2 }),
  status: varchar("status").notNull().default('pending'), // 'pending', 'reviewed', 'accepted', 'rejected'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Forum categories (user-created and default)
export const forumCategories = pgTable("forum_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  slug: varchar("slug").notNull().unique(),
  name: varchar("name").notNull(),
  description: varchar("description").notNull(),
  color: varchar("color").notNull().default("from-gray-500 to-slate-600"),
  icon: varchar("icon").notNull().default("MessageSquare"),
  createdBy: varchar("created_by").references(() => users.id, { onDelete: 'set null' }),
  isDefault: boolean("is_default").default(false),
  isAdminOnly: boolean("is_admin_only").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Forum posts
export const forumPosts = pgTable("forum_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  category: varchar("category").notNull(), // 'general', 'showcase', 'tutorials', 'jobs', 'photography', 'music'
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  authorName: varchar("author_name").notNull(),
  replyCount: integer("reply_count").default(0),
  viewCount: integer("view_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Forum comments
export const forumComments = pgTable("forum_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => forumPosts.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text("content").notNull(),
  authorName: varchar("author_name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Commission requests
export const commissions = pgTable("commissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").references(() => users.id, { onDelete: 'cascade' }),
  artistId: varchar("artist_id").references(() => users.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  category: varchar("category").notNull(),
  budget: varchar("budget").notNull(),
  timeline: varchar("timeline").notNull(),
  clientName: varchar("client_name").notNull(),
  clientEmail: varchar("client_email").notNull(),
  requirements: text("requirements"),
  style: varchar("style"),
  status: varchar("status").notNull().default('open'), // 'open', 'in_progress', 'completed', 'cancelled'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Messages
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  receiverId: varchar("receiver_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  relatedJobId: varchar("related_job_id").references(() => jobs.id),
  relatedCommissionId: varchar("related_commission_id").references(() => commissions.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Badges system for achievements and premium features
export const badges = pgTable("badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  iconUrl: varchar("icon_url"),
  badgeType: varchar("badge_type").notNull(), // 'achievement', 'premium', 'skill', 'verified'
  rarity: varchar("rarity").default("common"), // 'common', 'rare', 'epic', 'legendary'
  isActive: boolean("is_active").default(true),
  requirements: jsonb("requirements"), // Criteria to earn this badge
  createdAt: timestamp("created_at").defaultNow(),
});

// User badges junction table
export const userBadges = pgTable("user_badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  badgeId: varchar("badge_id").notNull().references(() => badges.id, { onDelete: 'cascade' }),
  earnedAt: timestamp("earned_at").defaultNow(),
  isDisplayed: boolean("is_displayed").default(false), // Whether user chose to display this badge
});

// Subscription plans
export const subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  billingCycle: varchar("billing_cycle").notNull(), // 'monthly', 'yearly'
  features: jsonb("features"), // Array of feature descriptions
  badgeSlots: integer("badge_slots").default(3),
  bannerAccess: boolean("banner_access").default(false),
  featuredCredits: integer("featured_credits").default(0), // Monthly featured listing credits
  prioritySupport: boolean("priority_support").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Premium content/courses for education revenue
export const premiumContent = pgTable("premium_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  description: text("description"),
  contentType: varchar("content_type").notNull(), // 'course', 'tutorial', 'template', 'preset'
  price: decimal("price", { precision: 10, scale: 2 }),
  thumbnailUrl: varchar("thumbnail_url"),
  tags: text("tags").array(),
  difficulty: varchar("difficulty"), // 'beginner', 'intermediate', 'advanced'
  estimatedDuration: integer("estimated_duration"), // in minutes
  isPublished: boolean("is_published").default(false),
  purchaseCount: integer("purchase_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  artistProfile: one(artistProfiles, {
    fields: [users.id],
    references: [artistProfiles.userId],
  }),
  jobs: many(jobs),
  applications: many(applications),
  sentMessages: many(messages, {
    relationName: 'sentMessages',
  }),
  userBadges: many(userBadges),
  premiumContent: many(premiumContent),
  receivedMessages: many(messages, {
    relationName: 'receivedMessages',
  }),
  clientCommissions: many(commissions, {
    relationName: 'clientCommissions',
  }),
  artistCommissions: many(commissions, {
    relationName: 'artistCommissions',
  }),
}));

export const artistProfilesRelations = relations(artistProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [artistProfiles.userId],
    references: [users.id],
  }),
  portfolioItems: many(portfolioItems),
}));

export const portfolioItemsRelations = relations(portfolioItems, ({ one }) => ({
  artistProfile: one(artistProfiles, {
    fields: [portfolioItems.artistProfileId],
    references: [artistProfiles.id],
  }),
}));

export const jobsRelations = relations(jobs, ({ one, many }) => ({
  employer: one(users, {
    fields: [jobs.employerId],
    references: [users.id],
  }),
  applications: many(applications),
}));

export const applicationsRelations = relations(applications, ({ one }) => ({
  job: one(jobs, {
    fields: [applications.jobId],
    references: [jobs.id],
  }),
  artist: one(users, {
    fields: [applications.artistId],
    references: [users.id],
  }),
}));

export const commissionsRelations = relations(commissions, ({ one }) => ({
  client: one(users, {
    fields: [commissions.clientId],
    references: [users.id],
    relationName: 'clientCommissions',
  }),
  artist: one(users, {
    fields: [commissions.artistId],
    references: [users.id],
    relationName: 'artistCommissions',
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
    relationName: 'sentMessages',
  }),
  receiver: one(users, {
    fields: [messages.receiverId],
    references: [users.id],
    relationName: 'receivedMessages',
  }),
  relatedJob: one(jobs, {
    fields: [messages.relatedJobId],
    references: [jobs.id],
  }),
  relatedCommission: one(commissions, {
    fields: [messages.relatedCommissionId],
    references: [commissions.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  userTypes: z.array(z.enum(['artist', 'employer', 'client'])).min(1, 'Please select at least one role'),
});

export const insertArtistProfileSchema = createInsertSchema(artistProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPortfolioItemSchema = createInsertSchema(portfolioItems).omit({
  id: true,
  createdAt: true,
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  applicationsCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertApplicationSchema = createInsertSchema(applications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  proposedRate: z.number().optional().or(z.string().optional()),
});

export const insertForumPostSchema = createInsertSchema(forumPosts).omit({
  id: true,
  replyCount: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertForumCommentSchema = createInsertSchema(forumComments).omit({
  id: true,
  createdAt: true,
});

export const insertForumCategorySchema = createInsertSchema(forumCategories).omit({
  id: true,
  createdAt: true,
});

export const insertCommissionSchema = createInsertSchema(commissions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Portfolio tables for user file organization
export const portfolios = pgTable("portfolios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id),
  name: varchar("name").notNull(),
  description: varchar("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const portfolioFiles = pgTable("portfolio_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portfolioId: varchar("portfolio_id").notNull().references(() => portfolios.id, { onDelete: "cascade" }),
  fileName: varchar("file_name").notNull(),
  fileUrl: varchar("file_url").notNull(),
  fileType: varchar("file_type").notNull(),
  fileSize: integer("file_size"),
  duration: integer("duration"), // Video duration in seconds
  title: varchar("title"), // User-defined title for the media
  description: text("description"),
  category: varchar("category"), // 'digital_art', 'traditional_art', 'video', 'music', etc.
  isPublic: boolean("is_public").default(false), // Privacy setting
  isSold: boolean("is_sold").default(false), // Sold status for artwork
  price: decimal("price", { precision: 10, scale: 2 }), // Artwork price
  metadata: jsonb("metadata").default({}), // Category-specific metadata
  thumbnailUrl: varchar("thumbnail_url"),
  cartStatus: varchar("cart_status").default('available'), // 'available', 'pending', 'sold'
  reservedBy: varchar("reserved_by").references(() => users.id, { onDelete: 'set null' }),
  reservedAt: timestamp("reserved_at"),
  isDeleted: boolean("is_deleted").default(false),
  deletedAt: timestamp("deleted_at"),
  deletedBy: varchar("deleted_by").references(() => users.id, { onDelete: 'set null' }),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// User documents table for resumes and cover letters
export const userDocuments = pgTable("user_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  documentType: varchar("document_type").notNull(), // 'resume' or 'cover_letter'
  fileName: varchar("file_name").notNull(),
  fileUrl: varchar("file_url").notNull(),
  fileType: varchar("file_type").notNull(),
  fileSize: integer("file_size"),
  isActive: boolean("is_active").default(true), // Allow users to have multiple but mark one as active
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Portfolio = typeof portfolios.$inferSelect;
export type InsertPortfolio = typeof portfolios.$inferInsert;
export type PortfolioFile = typeof portfolioFiles.$inferSelect;
export type InsertPortfolioFile = typeof portfolioFiles.$inferInsert;
export type UserDocument = typeof userDocuments.$inferSelect;
export type InsertUserDocument = typeof userDocuments.$inferInsert;
export type InsertArtistProfile = z.infer<typeof insertArtistProfileSchema>;
export type ArtistProfile = typeof artistProfiles.$inferSelect;
export type InsertPortfolioItem = z.infer<typeof insertPortfolioItemSchema>;
export type PortfolioItem = typeof portfolioItems.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applications.$inferSelect;
export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
export type ForumPost = typeof forumPosts.$inferSelect;
export type InsertForumCategory = z.infer<typeof insertForumCategorySchema>;
export type ForumCategory = typeof forumCategories.$inferSelect;
export type InsertForumComment = z.infer<typeof insertForumCommentSchema>;
export type ForumComment = typeof forumComments.$inferSelect;
export type InsertCommission = z.infer<typeof insertCommissionSchema>;
export type Commission = typeof commissions.$inferSelect;

// Badge schemas
export const insertBadgeSchema = createInsertSchema(badges);
export type InsertBadge = z.infer<typeof insertBadgeSchema>;
export type Badge = typeof badges.$inferSelect;

export const insertUserBadgeSchema = createInsertSchema(userBadges);
export type InsertUserBadge = z.infer<typeof insertUserBadgeSchema>;
export type UserBadge = typeof userBadges.$inferSelect;

// Subscription schemas
export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans);
export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;

// Premium content schemas
export const insertPremiumContentSchema = createInsertSchema(premiumContent);
export type InsertPremiumContent = z.infer<typeof insertPremiumContentSchema>;
export type PremiumContent = typeof premiumContent.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Category-specific metadata schemas
export const traditionalArtMetadataSchema = z.object({
  medium: z.string().min(1).max(100).optional(),
  size: z.object({
    length: z.number().positive(),
    width: z.number().positive(),
    unit: z.enum(['in', 'cm'])
  }).optional(),
  framed: z.boolean().optional(),
  creationDate: z.string().optional()
});

export const digitalArtMetadataSchema = z.object({
  software: z.string().min(1).max(100).optional(),
  resolution: z.object({
    width: z.number().positive(),
    height: z.number().positive()
  }).optional(),
  dpi: z.number().positive().optional(),
  layers: z.number().positive().optional()
});

export const photographyMetadataSchema = z.object({
  camera: z.string().min(1).max(100).optional(),
  lens: z.string().min(1).max(100).optional(),
  settings: z.object({
    aperture: z.string().optional(),
    shutterSpeed: z.string().optional(),
    iso: z.number().positive().optional()
  }).optional(),
  location: z.string().min(1).max(200).optional()
});

export const musicMetadataSchema = z.object({
  genre: z.string().min(1).max(50).optional(),
  bpm: z.number().positive().optional(),
  key: z.string().min(1).max(10).optional(),
  instruments: z.array(z.string()).optional()
});

export const videoMetadataSchema = z.object({
  resolution: z.object({
    width: z.number().positive(),
    height: z.number().positive()
  }).optional(),
  fps: z.number().positive().optional(),
  software: z.string().min(1).max(100).optional(),
  duration: z.number().positive().optional()
});

// Metadata validation by category
export const metadataSchemaByCategory = {
  traditional_art: traditionalArtMetadataSchema,
  digital_art: digitalArtMetadataSchema,
  photography: photographyMetadataSchema,
  music: musicMetadataSchema,
  video: videoMetadataSchema,
  graphic_design: digitalArtMetadataSchema, // Uses same fields as digital art
  illustration: digitalArtMetadataSchema,
  concept_art: digitalArtMetadataSchema,
  sculpture: traditionalArtMetadataSchema, // Uses same fields as traditional art
  mixed_media: traditionalArtMetadataSchema
} as const;

export type CategoryMetadata = {
  traditional_art: z.infer<typeof traditionalArtMetadataSchema>;
  digital_art: z.infer<typeof digitalArtMetadataSchema>;
  photography: z.infer<typeof photographyMetadataSchema>;
  music: z.infer<typeof musicMetadataSchema>;
  video: z.infer<typeof videoMetadataSchema>;
};

// Portfolio file update schema
export const updatePortfolioFileSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  price: z.string().optional(),
  metadata: z.record(z.unknown()).optional() // Will be validated by category-specific schema
});

// Page content for editable sections
export const pageContent = pgTable("page_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pageSlug: varchar("page_slug").notNull(), // e.g., 'learn', 'opportunities', 'gallery', 'forum', 'about', 'landing'
  sectionKey: varchar("section_key").notNull(), // e.g., 'hero_title', 'hero_description', 'cta_text'
  content: text("content").notNull(),
  contentType: varchar("content_type").default("text"), // 'text', 'html', 'markdown'
  isAdminOnly: boolean("is_admin_only").default(false), // If true, only admins can edit
  lastEditedBy: varchar("last_edited_by").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPageContentSchema = createInsertSchema(pageContent).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPageContent = z.infer<typeof insertPageContentSchema>;
export type PageContent = typeof pageContent.$inferSelect;

// ============================================
// NEW FEATURES - Application Tracking, Notifications, Analytics, etc.
// ============================================

// Application status history for tracking changes
export const applicationStatusHistory = pgTable("application_status_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").notNull().references(() => applications.id, { onDelete: 'cascade' }),
  status: varchar("status").notNull(),
  note: text("note"),
  changedBy: varchar("changed_by").references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Saved entities (favorites/bookmarks for jobs and artists)
export const savedEntities = pgTable("saved_entities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  targetType: varchar("target_type").notNull(), // 'job' or 'artist'
  targetId: varchar("target_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications system
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: varchar("type").notNull(), // 'message', 'application_update', 'forum_reply', 'review', 'milestone'
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  payload: jsonb("payload"), // Additional data like IDs, links, etc.
  isRead: boolean("is_read").default(false),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Forum thread subscriptions
export const forumSubscriptions = pgTable("forum_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  postId: varchar("post_id").notNull().references(() => forumPosts.id, { onDelete: 'cascade' }),
  lastNotifiedAt: timestamp("last_notified_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Portfolio views for analytics
export const portfolioViews = pgTable("portfolio_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portfolioFileId: varchar("portfolio_file_id").notNull().references(() => portfolioFiles.id, { onDelete: 'cascade' }),
  viewerId: varchar("viewer_id").references(() => users.id, { onDelete: 'set null' }),
  source: varchar("source"), // 'gallery', 'profile', 'search', 'direct'
  viewedAt: timestamp("viewed_at").defaultNow(),
});

// Artist reviews/testimonials
export const artistReviews = pgTable("artist_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  commissionId: varchar("commission_id").references(() => commissions.id, { onDelete: 'set null' }),
  reviewerId: varchar("reviewer_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  artistId: varchar("artist_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Commission milestones for large projects
export const commissionMilestones = pgTable("commission_milestones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  commissionId: varchar("commission_id").notNull().references(() => commissions.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  description: text("description"),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: timestamp("due_date"),
  status: varchar("status").notNull().default('pending'), // 'pending', 'in_progress', 'completed', 'paid'
  completedAt: timestamp("completed_at"),
  paidAt: timestamp("paid_at"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Invoices for completed work
export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: varchar("invoice_number").notNull().unique(),
  issuerId: varchar("issuer_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  recipientId: varchar("recipient_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  commissionId: varchar("commission_id").references(() => commissions.id, { onDelete: 'set null' }),
  lineItems: jsonb("line_items").notNull(), // Array of {description, quantity, unitPrice, total}
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 10, scale: 2 }).default("0"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status").notNull().default('draft'), // 'draft', 'sent', 'paid', 'overdue', 'cancelled'
  dueDate: timestamp("due_date"),
  paidAt: timestamp("paid_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contract templates
export const contractTemplates = pgTable("contract_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerId: varchar("owner_id").references(() => users.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  description: text("description"),
  content: text("content").notNull(), // Template body with placeholders
  category: varchar("category").notNull(), // 'freelance', 'commission', 'employment', 'nda', 'other'
  isSystemTemplate: boolean("is_system_template").default(false),
  isPublic: boolean("is_public").default(false),
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contracts created from templates
export const contracts = pgTable("contracts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").references(() => contractTemplates.id, { onDelete: 'set null' }),
  commissionId: varchar("commission_id").references(() => commissions.id, { onDelete: 'set null' }),
  creatorId: varchar("creator_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  counterpartyId: varchar("counterparty_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  content: text("content").notNull(), // Filled template content
  status: varchar("status").notNull().default('draft'), // 'draft', 'pending_signature', 'signed', 'expired', 'cancelled'
  creatorSignedAt: timestamp("creator_signed_at"),
  counterpartySignedAt: timestamp("counterparty_signed_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas for new tables
export const insertApplicationStatusHistorySchema = createInsertSchema(applicationStatusHistory).omit({
  id: true,
  createdAt: true,
});

export const insertSavedEntitySchema = createInsertSchema(savedEntities).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
  readAt: true,
});

export const insertForumSubscriptionSchema = createInsertSchema(forumSubscriptions).omit({
  id: true,
  createdAt: true,
  lastNotifiedAt: true,
});

export const insertPortfolioViewSchema = createInsertSchema(portfolioViews).omit({
  id: true,
  viewedAt: true,
});

export const insertArtistReviewSchema = createInsertSchema(artistReviews).omit({
  id: true,
  createdAt: true,
}).extend({
  rating: z.number().min(1).max(5),
});

export const insertCommissionMilestoneSchema = createInsertSchema(commissionMilestones).omit({
  id: true,
  createdAt: true,
  completedAt: true,
  paidAt: true,
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  paidAt: true,
});

export const insertContractTemplateSchema = createInsertSchema(contractTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  usageCount: true,
});

export const insertContractSchema = createInsertSchema(contracts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  creatorSignedAt: true,
  counterpartySignedAt: true,
});

// Types for new tables
export type ApplicationStatusHistory = typeof applicationStatusHistory.$inferSelect;
export type InsertApplicationStatusHistory = z.infer<typeof insertApplicationStatusHistorySchema>;
export type SavedEntity = typeof savedEntities.$inferSelect;
export type InsertSavedEntity = z.infer<typeof insertSavedEntitySchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type ForumSubscription = typeof forumSubscriptions.$inferSelect;
export type InsertForumSubscription = z.infer<typeof insertForumSubscriptionSchema>;
export type PortfolioView = typeof portfolioViews.$inferSelect;
export type InsertPortfolioView = z.infer<typeof insertPortfolioViewSchema>;
export type ArtistReview = typeof artistReviews.$inferSelect;
export type InsertArtistReview = z.infer<typeof insertArtistReviewSchema>;
export type CommissionMilestone = typeof commissionMilestones.$inferSelect;
export type InsertCommissionMilestone = z.infer<typeof insertCommissionMilestoneSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type ContractTemplate = typeof contractTemplates.$inferSelect;
export type InsertContractTemplate = z.infer<typeof insertContractTemplateSchema>;
export type Contract = typeof contracts.$inferSelect;
export type InsertContract = z.infer<typeof insertContractSchema>;

// ============================================
// PLATFORM INFRASTRUCTURE - Auth, Security, Compliance
// ============================================

// Password reset tokens
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: varchar("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Consent tracking (ToS, Privacy Policy)
export const consentRecords = pgTable("consent_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  policyType: varchar("policy_type").notNull(), // 'terms_of_service', 'privacy_policy', 'cookie_policy'
  policyVersion: varchar("policy_version").notNull(), // e.g., '1.0', '2.0'
  acceptedAt: timestamp("accepted_at").defaultNow(),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
});

// Audit logs (immutable)
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  actorId: varchar("actor_id").references(() => users.id, { onDelete: 'set null' }),
  actorEmail: varchar("actor_email"),
  action: varchar("action").notNull(), // 'user.login', 'user.signup', 'user.delete', 'admin.ban', 'payment.refund', etc.
  targetType: varchar("target_type"), // 'user', 'job', 'portfolio_file', 'commission', 'payment', etc.
  targetId: varchar("target_id"),
  metadata: jsonb("metadata"), // Additional context
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// User reports
export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reporterId: varchar("reporter_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  targetType: varchar("target_type").notNull(), // 'user', 'portfolio_file', 'forum_post', 'forum_comment', 'commission', 'job'
  targetId: varchar("target_id").notNull(),
  reason: varchar("reason").notNull(), // 'spam', 'harassment', 'inappropriate', 'copyright', 'fraud', 'other'
  description: text("description"),
  status: varchar("status").notNull().default('pending'), // 'pending', 'reviewing', 'resolved', 'dismissed'
  resolvedBy: varchar("resolved_by").references(() => users.id, { onDelete: 'set null' }),
  resolutionNote: text("resolution_note"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// User bans
export const bans = pgTable("bans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  bannedBy: varchar("banned_by").notNull().references(() => users.id, { onDelete: 'set null' }),
  reason: text("reason").notNull(),
  banType: varchar("ban_type").notNull().default('temporary'), // 'temporary', 'permanent'
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Ban appeals
export const appeals = pgTable("appeals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  banId: varchar("ban_id").notNull().references(() => bans.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  statement: text("statement").notNull(),
  status: varchar("status").notNull().default('pending'), // 'pending', 'approved', 'denied'
  reviewedBy: varchar("reviewed_by").references(() => users.id, { onDelete: 'set null' }),
  reviewNote: text("review_note"),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Payment transactions
export const paymentTransactions = pgTable("payment_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  stripePaymentIntentId: varchar("stripe_payment_intent_id").unique(),
  idempotencyKey: varchar("idempotency_key").unique(),
  amount: integer("amount").notNull(), // in cents
  currency: varchar("currency").notNull().default('usd'),
  status: varchar("status").notNull().default('pending'), // 'pending', 'succeeded', 'failed', 'refunded', 'partially_refunded', 'disputed'
  description: varchar("description"),
  relatedType: varchar("related_type"), // 'subscription', 'artwork_purchase', 'commission_payment'
  relatedId: varchar("related_id"),
  receiptUrl: varchar("receipt_url"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Refunds
export const refunds = pgTable("refunds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  paymentTransactionId: varchar("payment_transaction_id").notNull().references(() => paymentTransactions.id, { onDelete: 'cascade' }),
  stripeRefundId: varchar("stripe_refund_id").unique(),
  amount: integer("amount").notNull(), // in cents
  reason: varchar("reason").notNull(), // 'requested_by_customer', 'duplicate', 'fraudulent', 'other'
  status: varchar("status").notNull().default('pending'), // 'pending', 'succeeded', 'failed'
  issuedBy: varchar("issued_by").references(() => users.id, { onDelete: 'set null' }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Rate limit events (for bot detection)
export const rateLimitEvents = pgTable("rate_limit_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ipAddress: varchar("ip_address").notNull(),
  userId: varchar("user_id").references(() => users.id, { onDelete: 'set null' }),
  endpoint: varchar("endpoint").notNull(),
  blocked: boolean("blocked").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Analytics daily aggregates
export const analyticsDailyStats = pgTable("analytics_daily_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: timestamp("date").notNull(),
  signups: integer("signups").default(0),
  activeUsers: integer("active_users").default(0),
  uploads: integer("uploads").default(0),
  jobsPosted: integer("jobs_posted").default(0),
  applicationsSubmitted: integer("applications_submitted").default(0),
  commissionsCreated: integer("commissions_created").default(0),
  forumPosts: integer("forum_posts").default(0),
  totalRevenue: integer("total_revenue").default(0), // in cents
  refundsIssued: integer("refunds_issued").default(0), // in cents
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for new tables
export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
  usedAt: true,
});

export const insertConsentRecordSchema = createInsertSchema(consentRecords).omit({
  id: true,
  acceptedAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
  resolvedBy: true,
  resolutionNote: true,
});

export const insertBanSchema = createInsertSchema(bans).omit({
  id: true,
  createdAt: true,
});

export const insertAppealSchema = createInsertSchema(appeals).omit({
  id: true,
  createdAt: true,
  reviewedAt: true,
  reviewedBy: true,
  reviewNote: true,
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRefundSchema = createInsertSchema(refunds).omit({
  id: true,
  createdAt: true,
});

export const insertRateLimitEventSchema = createInsertSchema(rateLimitEvents).omit({
  id: true,
  createdAt: true,
});

export const insertAnalyticsDailyStatsSchema = createInsertSchema(analyticsDailyStats).omit({
  id: true,
  createdAt: true,
});

// Types
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type ConsentRecord = typeof consentRecords.$inferSelect;
export type InsertConsentRecord = z.infer<typeof insertConsentRecordSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Ban = typeof bans.$inferSelect;
export type InsertBan = z.infer<typeof insertBanSchema>;
export type Appeal = typeof appeals.$inferSelect;
export type InsertAppeal = z.infer<typeof insertAppealSchema>;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type InsertPaymentTransaction = z.infer<typeof insertPaymentTransactionSchema>;
export type Refund = typeof refunds.$inferSelect;
export type InsertRefund = z.infer<typeof insertRefundSchema>;
export type RateLimitEvent = typeof rateLimitEvents.$inferSelect;
export type InsertRateLimitEvent = z.infer<typeof insertRateLimitEventSchema>;
export type AnalyticsDailyStat = typeof analyticsDailyStats.$inferSelect;
export type InsertAnalyticsDailyStat = z.infer<typeof insertAnalyticsDailyStatsSchema>;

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
  passwordResetToken: varchar("password_reset_token"),
  passwordResetTokenExpiry: timestamp("password_reset_token_expiry"),
  pendingEmail: varchar("pending_email"),
  emailChangeToken: varchar("email_change_token"),
  emailChangeTokenExpiry: timestamp("email_change_token_expiry"),
  // Revenue Features
  subscriptionTier: varchar("subscription_tier").default("free"), // 'free', 'pro', 'enterprise'
  subscriptionEndDate: timestamp("subscription_end_date"),
  badgeSlots: integer("badge_slots").default(3), // Number of badges user can display
  bannerSlot: boolean("banner_slot").default(false), // Premium banner space access
  featuredListingCredits: integer("featured_listing_credits").default(0), // Credits for promoting posts/profiles
  themePreference: varchar("theme_preference").default("light"), // 'light' or 'dark'
  bio: text("bio"), // User bio/about text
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
  workLocation: varchar("work_location"), // 'remote', 'on_site', 'hybrid'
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

// Employer reviews - rating system based on Glassdoor/Indeed model
export const employerReviews = pgTable("employer_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employerId: varchar("employer_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  reviewerId: varchar("reviewer_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  // 5 sub-category ratings (1-5 scale) based on industry standards
  communicationRating: integer("communication_rating").notNull(), // How well employer communicates
  paymentRating: integer("payment_rating").notNull(), // Payment timeliness and fairness
  professionalismRating: integer("professionalism_rating").notNull(), // Professional conduct
  clarityRating: integer("clarity_rating").notNull(), // Project clarity and expectations
  recommendRating: integer("recommend_rating").notNull(), // Would recommend to other artists
  // Overall calculated rating (average of 5 sub-ratings)
  overallRating: decimal("overall_rating", { precision: 2, scale: 1 }).notNull(),
  reviewText: text("review_text"),
  isAnonymous: boolean("is_anonymous").default(false),
  createdAt: timestamp("created_at").defaultNow(),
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

export const insertEmployerReviewSchema = createInsertSchema(employerReviews).omit({
  id: true,
  createdAt: true,
}).extend({
  communicationRating: z.number().min(1).max(5),
  paymentRating: z.number().min(1).max(5),
  professionalismRating: z.number().min(1).max(5),
  clarityRating: z.number().min(1).max(5),
  recommendRating: z.number().min(1).max(5),
});

// Types
export type InsertEmployerReview = z.infer<typeof insertEmployerReviewSchema>;
export type EmployerReview = typeof employerReviews.$inferSelect;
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
  isFeatured: boolean("is_featured").default(false), // Featured on landing page
  isSold: boolean("is_sold").default(false), // Sold status for artwork
  price: decimal("price", { precision: 10, scale: 2 }), // Artwork price
  metadata: jsonb("metadata").default({}), // Category-specific metadata
  thumbnailUrl: varchar("thumbnail_url"),
  audioClipUrl: varchar("audio_clip_url"), // Optional music clip to accompany the artwork
  videoTrailerUrl: varchar("video_trailer_url"), // Optional video trailer to accompany the artwork
  cartStatus: varchar("cart_status").default('available'), // 'available', 'pending', 'sold'
  reservedBy: varchar("reserved_by").references(() => users.id, { onDelete: 'set null' }), // User who has it in cart
  reservedAt: timestamp("reserved_at"), // When it was added to cart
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

// Tier settings - configurable subscription tier limits and pricing
export const tierSettings = pgTable("tier_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tierKey: varchar("tier_key").notNull().unique(), // 'free', 'intermediate', 'pro', 'ultimate'
  name: varchar("name").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull().default("0"),
  publicArtworkLimit: integer("public_artwork_limit").notNull().default(1),
  totalArtworkLimit: integer("total_artwork_limit").notNull().default(10),
  featuredArtworkLimit: integer("featured_artwork_limit").notNull().default(0),
  features: text("features").array().default(sql`ARRAY[]::text[]`),
  couponCode: varchar("coupon_code"), // Optional coupon code for free upgrade
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTierSettingsSchema = createInsertSchema(tierSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types for new tables
export type TierSettings = typeof tierSettings.$inferSelect;
export type InsertTierSettings = z.infer<typeof insertTierSettingsSchema>;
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

// Site settings - global site configuration including background music
export const siteSettings = pgTable("site_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  settingKey: varchar("setting_key").notNull().unique(),
  settingValue: text("setting_value"),
  fileUrl: text("file_url"),
  fileName: text("file_name"),
  mimeType: varchar("mime_type"),
  isEnabled: boolean("is_enabled").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
  updatedBy: varchar("updated_by"),
});

export const insertSiteSettingsSchema = createInsertSchema(siteSettings).omit({
  id: true,
  updatedAt: true,
});

export type SiteSettings = typeof siteSettings.$inferSelect;
export type InsertSiteSettings = z.infer<typeof insertSiteSettingsSchema>;

// Email notification preferences - customizable settings for each user
export const notificationPreferences = pgTable("notification_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  // Job-related notifications (for artists)
  jobAlerts: boolean("job_alerts").default(true).notNull(),
  jobAlertCategories: varchar("job_alert_categories").array().default(sql`ARRAY[]::varchar[]`), // Filter by category
  jobAlertFrequency: varchar("job_alert_frequency").default("instant").notNull(), // 'instant', 'daily', 'weekly'
  // Message notifications
  newMessages: boolean("new_messages").default(true).notNull(),
  messageDigest: boolean("message_digest").default(false).notNull(), // Daily digest instead of instant
  // Application updates (for artists)
  applicationUpdates: boolean("application_updates").default(true).notNull(),
  // Commission notifications
  commissionUpdates: boolean("commission_updates").default(true).notNull(),
  // Platform updates
  platformNews: boolean("platform_news").default(true).notNull(),
  weeklyDigest: boolean("weekly_digest").default(false).notNull(),
  marketingEmails: boolean("marketing_emails").default(false).notNull(),
  // Forum notifications
  forumReplies: boolean("forum_replies").default(true).notNull(),
  // Global email toggle
  emailsEnabled: boolean("emails_enabled").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertNotificationPreferencesSchema = createInsertSchema(notificationPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type NotificationPreferences = typeof notificationPreferences.$inferSelect;
export type InsertNotificationPreferences = z.infer<typeof insertNotificationPreferencesSchema>;

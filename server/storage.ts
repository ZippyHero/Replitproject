import {
  users,
  artistProfiles,
  portfolioItems,
  portfolios,
  portfolioFiles,
  userDocuments,
  jobs,
  applications,
  commissions,
  messages,
  forumPosts,
  forumCategories,
  forumComments,
  pageContent,
  applicationStatusHistory,
  savedEntities,
  notifications,
  forumSubscriptions,
  portfolioViews,
  artistReviews,
  commissionMilestones,
  invoices,
  contractTemplates,
  contracts,
  passwordResetTokens,
  consentRecords,
  auditLogs,
  reports,
  bans,
  appeals,
  paymentTransactions,
  refunds,
  rateLimitEvents,
  analyticsDailyStats,
  type User,
  type UpsertUser,
  type ArtistProfile,
  type InsertArtistProfile,
  type PortfolioItem,
  type InsertPortfolioItem,
  type Portfolio,
  type InsertPortfolio,
  type PortfolioFile,
  type InsertPortfolioFile,
  type UserDocument,
  type InsertUserDocument,
  type Job,
  type InsertJob,
  type Application,
  type InsertApplication,
  type Commission,
  type InsertCommission,
  type Message,
  type InsertMessage,
  type ForumPost,
  type InsertForumPost,
  type ForumCategory,
  type InsertForumCategory,
  type ForumComment,
  type InsertForumComment,
  type PageContent,
  type InsertPageContent,
  type ApplicationStatusHistory,
  type InsertApplicationStatusHistory,
  type SavedEntity,
  type InsertSavedEntity,
  type Notification,
  type InsertNotification,
  type ForumSubscription,
  type InsertForumSubscription,
  type PortfolioView,
  type InsertPortfolioView,
  type ArtistReview,
  type InsertArtistReview,
  type CommissionMilestone,
  type InsertCommissionMilestone,
  type Invoice,
  type InsertInvoice,
  type ContractTemplate,
  type InsertContractTemplate,
  type Contract,
  type InsertContract,
  type PasswordResetToken,
  type InsertPasswordResetToken,
  type ConsentRecord,
  type InsertConsentRecord,
  type AuditLog,
  type InsertAuditLog,
  type Report,
  type InsertReport,
  type Ban,
  type InsertBan,
  type Appeal,
  type InsertAppeal,
  type PaymentTransaction,
  type InsertPaymentTransaction,
  type Refund,
  type InsertRefund,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByVerificationToken(token: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, userData: Partial<User>): Promise<User | undefined>;
  deleteUnverifiedUsers(olderThanDate: Date): Promise<User[]>;
  getUnverifiedUsers(olderThanDate: Date): Promise<User[]>;
  deleteUserByEmail(email: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  adminUpdateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  adminDeleteUser(id: string): Promise<User | undefined>;
  getStats(): Promise<{ users: number; portfolios: number; files: number; jobs: number; commissions: number; forumPosts: number }>;
  
  // Artist profile operations
  createArtistProfile(profile: InsertArtistProfile): Promise<ArtistProfile>;
  getArtistProfile(userId: string): Promise<ArtistProfile | undefined>;
  updateArtistProfile(userId: string, profile: Partial<InsertArtistProfile>): Promise<ArtistProfile | undefined>;
  getArtistProfiles(limit?: number, offset?: number): Promise<ArtistProfile[]>;
  searchArtistProfiles(query: string, specialty?: string): Promise<ArtistProfile[]>;
  
  // Portfolio operations
  addPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem>;
  getPortfolioItems(artistProfileId: string): Promise<PortfolioItem[]>;
  deletePortfolioItem(id: string, artistProfileId: string): Promise<void>;
  
  // User portfolio operations
  createPortfolio(portfolio: InsertPortfolio): Promise<Portfolio>;
  getPortfolio(id: string): Promise<Portfolio | undefined>;
  getUserPortfolios(userId: string): Promise<Portfolio[]>;
  getOrCreateUserPortfolio(userId: string): Promise<Portfolio>;
  updatePortfolio(id: string, userId: string, updates: Partial<InsertPortfolio>): Promise<Portfolio>;
  deletePortfolio(id: string, userId: string): Promise<void>;
  
  // Portfolio file operations
  addPortfolioFile(file: InsertPortfolioFile): Promise<PortfolioFile>;
  getPortfolioFiles(portfolioId: string): Promise<PortfolioFile[]>;
  getPortfolioFile(id: string): Promise<PortfolioFile | undefined>;
  updatePortfolioFile(id: string, portfolioId: string, updates: Partial<InsertPortfolioFile>): Promise<PortfolioFile>;
  markPortfolioFileAsSold(fileId: string, userId: string, isSold: boolean): Promise<PortfolioFile | undefined>;
  deletePortfolioFile(id: string, portfolioId: string): Promise<void>;
  getPublicPortfolioFiles(category?: string, searchQuery?: string, sortBy?: string, limit?: number, artistId?: string): Promise<PortfolioFile[]>;
  getUserPublicPortfolioFiles(userId: string): Promise<PortfolioFile[]>;
  getUserAllPortfolioFiles(userId: string): Promise<PortfolioFile[]>;
  reservePortfolioFile(fileId: string, userId: string): Promise<{ success: boolean; message?: string; file?: PortfolioFile }>;
  unreservePortfolioFile(fileId: string, userId: string): Promise<{ success: boolean; message?: string }>;
  
  // User document operations (resumes and cover letters)
  addUserDocument(document: InsertUserDocument): Promise<UserDocument>;
  getUserDocuments(userId: string, documentType?: string): Promise<UserDocument[]>;
  getUserDocument(id: string): Promise<UserDocument | undefined>;
  updateUserDocument(id: string, userId: string, updates: Partial<InsertUserDocument>): Promise<UserDocument>;
  deleteUserDocument(id: string, userId: string): Promise<void>;
  setActiveDocument(id: string, userId: string, documentType: string): Promise<void>;
  
  // Job operations
  createJob(job: InsertJob): Promise<Job>;
  getJobs(limit?: number, offset?: number): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  updateJob(id: string, job: Partial<InsertJob>): Promise<Job>;
  deleteJob(id: string): Promise<void>;
  searchJobs(query?: string, jobType?: string, location?: string): Promise<Job[]>;
  getUserJobs(employerId: string): Promise<Job[]>;
  
  // Application operations
  createApplication(application: InsertApplication): Promise<Application>;
  getJobApplications(jobId: string): Promise<Application[]>;
  getUserApplications(artistId: string): Promise<Application[]>;
  updateApplicationStatus(id: string, status: string): Promise<Application>;
  
  // Commission operations
  createCommission(commission: InsertCommission): Promise<Commission>;
  getCommissions(limit?: number, offset?: number): Promise<Commission[]>;
  getUserCommissions(userId: string, type: 'client' | 'artist'): Promise<Commission[]>;
  updateCommissionStatus(id: string, status: string): Promise<Commission>;
  updateCommission(id: string, clientId: string, updates: Partial<InsertCommission>): Promise<Commission>;
  deleteCommission(id: string, clientId: string): Promise<void>;
  
  // Message operations
  sendMessage(message: InsertMessage): Promise<Message>;
  getConversation(userId1: string, userId2: string): Promise<Message[]>;
  getUserMessages(userId: string): Promise<Message[]>;
  markMessageAsRead(id: string): Promise<void>;
  
  // Forum post operations
  createForumPost(post: InsertForumPost): Promise<ForumPost>;
  getForumPosts(category?: string, limit?: number, offset?: number): Promise<ForumPost[]>;
  getForumPost(id: string): Promise<ForumPost | undefined>;
  getUserForumPosts(userId: string): Promise<ForumPost[]>;
  updateForumPost(id: string, userId: string, updates: { title: string; content: string }): Promise<ForumPost>;
  deleteForumPost(id: string, userId: string, isAdmin?: boolean): Promise<void>;
  
  // Forum category operations
  createForumCategory(category: InsertForumCategory): Promise<ForumCategory>;
  getForumCategories(): Promise<ForumCategory[]>;
  getForumCategory(id: string): Promise<ForumCategory | undefined>;
  deleteForumCategory(id: string, userId: string): Promise<void>;
  
  // Forum comment operations
  createForumComment(comment: InsertForumComment): Promise<ForumComment>;
  getForumComments(postId: string): Promise<ForumComment[]>;
  deleteForumComment(id: string, userId: string): Promise<void>;
  
  // Page content operations
  getPageContent(pageSlug: string): Promise<PageContent[]>;
  getPageContentSection(pageSlug: string, sectionKey: string): Promise<PageContent | undefined>;
  upsertPageContent(content: InsertPageContent): Promise<PageContent>;
  deletePageContent(pageSlug: string, sectionKey: string): Promise<void>;
  
  // Application status history operations
  addApplicationStatusHistory(history: InsertApplicationStatusHistory): Promise<ApplicationStatusHistory>;
  getApplicationStatusHistory(applicationId: string): Promise<ApplicationStatusHistory[]>;
  
  // Saved entities (favorites) operations
  saveEntity(entity: InsertSavedEntity): Promise<SavedEntity>;
  unsaveEntity(userId: string, targetType: string, targetId: string): Promise<void>;
  getSavedEntities(userId: string, targetType?: string): Promise<SavedEntity[]>;
  isEntitySaved(userId: string, targetType: string, targetId: string): Promise<boolean>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string, unreadOnly?: boolean): Promise<Notification[]>;
  markNotificationAsRead(id: string, userId: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  
  // Forum subscription operations
  subscribeToPost(subscription: InsertForumSubscription): Promise<ForumSubscription>;
  unsubscribeFromPost(userId: string, postId: string): Promise<void>;
  getPostSubscribers(postId: string): Promise<ForumSubscription[]>;
  isSubscribedToPost(userId: string, postId: string): Promise<boolean>;
  
  // Portfolio view/analytics operations
  recordPortfolioView(view: InsertPortfolioView): Promise<PortfolioView>;
  getPortfolioViewCount(portfolioFileId: string): Promise<number>;
  getPortfolioAnalytics(userId: string): Promise<{ totalViews: number; fileViews: { fileId: string; views: number }[] }>;
  
  // Artist review operations
  createArtistReview(review: InsertArtistReview): Promise<ArtistReview>;
  getArtistReviews(artistId: string): Promise<ArtistReview[]>;
  getArtistAverageRating(artistId: string): Promise<number>;
  
  // Commission milestone operations
  createCommissionMilestone(milestone: InsertCommissionMilestone): Promise<CommissionMilestone>;
  getCommissionMilestones(commissionId: string): Promise<CommissionMilestone[]>;
  updateCommissionMilestone(id: string, updates: Partial<InsertCommissionMilestone>): Promise<CommissionMilestone>;
  deleteCommissionMilestone(id: string): Promise<void>;
  
  // Invoice operations
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getUserInvoices(userId: string, type: 'issued' | 'received'): Promise<Invoice[]>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  updateInvoiceStatus(id: string, status: string): Promise<Invoice>;
  
  // Contract template operations
  createContractTemplate(template: InsertContractTemplate): Promise<ContractTemplate>;
  getContractTemplates(category?: string): Promise<ContractTemplate[]>;
  getPublicContractTemplates(): Promise<ContractTemplate[]>;
  
  // Contract operations
  createContract(contract: InsertContract): Promise<Contract>;
  getUserContracts(userId: string): Promise<Contract[]>;
  getContract(id: string): Promise<Contract | undefined>;
  signContract(id: string, userId: string): Promise<Contract>;
  
  // Password reset operations
  createPasswordResetToken(data: InsertPasswordResetToken): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  markPasswordResetTokenUsed(id: string): Promise<void>;
  
  // Consent tracking operations
  recordConsent(data: InsertConsentRecord): Promise<ConsentRecord>;
  getUserConsents(userId: string): Promise<ConsentRecord[]>;
  
  // Audit log operations
  createAuditLog(data: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(filters?: { actorId?: string; action?: string; targetType?: string; limit?: number; offset?: number }): Promise<AuditLog[]>;
  
  // Report operations
  createReport(data: InsertReport): Promise<Report>;
  getReports(status?: string, limit?: number, offset?: number): Promise<Report[]>;
  getReport(id: string): Promise<Report | undefined>;
  resolveReport(id: string, resolvedBy: string, status: string, note?: string): Promise<Report>;
  
  // Ban operations
  createBan(data: InsertBan): Promise<Ban>;
  getUserBans(userId: string): Promise<Ban[]>;
  getActiveBan(userId: string): Promise<Ban | undefined>;
  deactivateBan(id: string): Promise<Ban>;
  
  // Appeal operations
  createAppeal(data: InsertAppeal): Promise<Appeal>;
  getAppeals(status?: string): Promise<Appeal[]>;
  reviewAppeal(id: string, reviewedBy: string, status: string, note?: string): Promise<Appeal>;
  
  // Payment transaction operations
  createPaymentTransaction(data: InsertPaymentTransaction): Promise<PaymentTransaction>;
  getPaymentTransaction(id: string): Promise<PaymentTransaction | undefined>;
  getPaymentTransactionByStripeId(stripePaymentIntentId: string): Promise<PaymentTransaction | undefined>;
  getPaymentTransactionByIdempotencyKey(key: string): Promise<PaymentTransaction | undefined>;
  updatePaymentTransaction(id: string, updates: Partial<PaymentTransaction>): Promise<PaymentTransaction>;
  getUserPaymentTransactions(userId: string): Promise<PaymentTransaction[]>;
  
  // Refund operations
  createRefund(data: InsertRefund): Promise<Refund>;
  getRefund(id: string): Promise<Refund | undefined>;
  getPaymentRefunds(paymentTransactionId: string): Promise<Refund[]>;
  updateRefundStatus(id: string, status: string, stripeRefundId?: string): Promise<Refund>;
  
  // Soft delete portfolio file operations
  softDeletePortfolioFile(id: string, userId: string): Promise<PortfolioFile | undefined>;
  restorePortfolioFile(id: string, userId: string): Promise<PortfolioFile | undefined>;

  // Admin list-all operations
  getAllBans(): Promise<Ban[]>;
  getAllPaymentTransactions(limit?: number, offset?: number): Promise<PaymentTransaction[]>;
  getAllRefunds(limit?: number, offset?: number): Promise<Refund[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByVerificationToken(token: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.verificationToken, token));
    return user;
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...userData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async deleteUnverifiedUsers(olderThanDate: Date): Promise<User[]> {
    const deletedUsers = await db
      .delete(users)
      .where(
        and(
          eq(users.isVerified, false),
          sql`${users.createdAt} < ${olderThanDate}`
        )
      )
      .returning();
    return deletedUsers;
  }

  async getUnverifiedUsers(olderThanDate: Date): Promise<User[]> {
    const unverifiedUsers = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.isVerified, false),
          sql`${users.createdAt} < ${olderThanDate}`
        )
      )
      .orderBy(desc(users.createdAt));
    return unverifiedUsers;
  }

  async deleteUserByEmail(email: string): Promise<User | undefined> {
    const [deletedUser] = await db
      .delete(users)
      .where(eq(users.email, email))
      .returning();
    return deletedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async adminUpdateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async adminDeleteUser(id: string): Promise<User | undefined> {
    const [deletedUser] = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning();
    return deletedUser;
  }

  async getStats(): Promise<{ users: number; portfolios: number; files: number; jobs: number; commissions: number; forumPosts: number }> {
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [portfolioCount] = await db.select({ count: sql<number>`count(*)` }).from(portfolios);
    const [fileCount] = await db.select({ count: sql<number>`count(*)` }).from(portfolioFiles);
    const [jobCount] = await db.select({ count: sql<number>`count(*)` }).from(jobs);
    const [commissionCount] = await db.select({ count: sql<number>`count(*)` }).from(commissions);
    const [forumPostCount] = await db.select({ count: sql<number>`count(*)` }).from(forumPosts);
    
    return {
      users: Number(userCount.count),
      portfolios: Number(portfolioCount.count),
      files: Number(fileCount.count),
      jobs: Number(jobCount.count),
      commissions: Number(commissionCount.count),
      forumPosts: Number(forumPostCount.count)
    };
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          userTypes: userData.userTypes,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Set user role for admin functionality
  async setUserRole(userId: string, role: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Artist profile operations
  async createArtistProfile(profile: InsertArtistProfile): Promise<ArtistProfile> {
    const [artistProfile] = await db
      .insert(artistProfiles)
      .values(profile)
      .returning();
    return artistProfile;
  }

  async getArtistProfile(userId: string): Promise<ArtistProfile | undefined> {
    const [profile] = await db
      .select()
      .from(artistProfiles)
      .leftJoin(users, eq(artistProfiles.userId, users.id))
      .where(eq(artistProfiles.userId, userId));
    
    if (!profile) return undefined;
    
    // Transform the result to match expected structure
    return {
      ...profile.artist_profiles,
      user: profile.users
    } as any;
  }

  async updateArtistProfile(userId: string, profile: Partial<InsertArtistProfile>): Promise<ArtistProfile | undefined> {
    const [updatedProfile] = await db
      .update(artistProfiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(artistProfiles.userId, userId))
      .returning();
    return updatedProfile;
  }

  async getArtistProfiles(limit = 20, offset = 0): Promise<ArtistProfile[]> {
    const profiles = await db
      .select()
      .from(artistProfiles)
      .leftJoin(users, eq(artistProfiles.userId, users.id))
      .limit(limit)
      .offset(offset)
      .orderBy(desc(artistProfiles.createdAt));
    
    // Transform the result to match expected structure, stripping sensitive fields
    return profiles.map(profile => {
      const { password, verificationToken, verificationTokenExpiry, ...safeUser } = profile.users || {};
      return {
        ...profile.artist_profiles,
        user: safeUser
      };
    }) as any;
  }

  async searchArtistProfiles(query: string, specialty?: string): Promise<ArtistProfile[]> {
    let conditions = [];
    
    if (query) {
      conditions.push(
        or(
          ilike(artistProfiles.displayName, `%${query}%`),
          ilike(artistProfiles.bio, `%${query}%`),
          // Search within skills array - check if any skill contains the query
          sql`EXISTS (
            SELECT 1 FROM unnest(${artistProfiles.skills}) AS skill 
            WHERE skill ILIKE ${`%${query}%`}
          )`
        )
      );
    }
    
    if (specialty) {
      conditions.push(eq(artistProfiles.specialty, specialty));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const profiles = await db
      .select()
      .from(artistProfiles)
      .leftJoin(users, eq(artistProfiles.userId, users.id))
      .where(whereClause)
      .orderBy(desc(artistProfiles.createdAt));
    
    // Transform the result to match expected structure, stripping sensitive fields
    return profiles.map(profile => {
      const { password, verificationToken, verificationTokenExpiry, ...safeUser } = profile.users || {};
      return {
        ...profile.artist_profiles,
        user: safeUser
      };
    }) as any;
  }

  // Portfolio operations
  async addPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem> {
    const [portfolioItem] = await db
      .insert(portfolioItems)
      .values(item)
      .returning();
    return portfolioItem;
  }

  async getPortfolioItems(artistProfileId: string): Promise<PortfolioItem[]> {
    return await db
      .select()
      .from(portfolioItems)
      .where(and(
        eq(portfolioItems.artistProfileId, artistProfileId),
        eq(portfolioItems.isPublic, true)
      ))
      .orderBy(portfolioItems.sortOrder, desc(portfolioItems.createdAt));
  }

  async deletePortfolioItem(id: string, artistProfileId: string): Promise<void> {
    await db
      .delete(portfolioItems)
      .where(and(
        eq(portfolioItems.id, id),
        eq(portfolioItems.artistProfileId, artistProfileId)
      ));
  }

  // User portfolio operations
  async createPortfolio(portfolio: InsertPortfolio): Promise<Portfolio> {
    const [newPortfolio] = await db
      .insert(portfolios)
      .values(portfolio)
      .returning();
    return newPortfolio;
  }

  async getPortfolio(id: string): Promise<Portfolio | undefined> {
    const [portfolio] = await db
      .select()
      .from(portfolios)
      .where(eq(portfolios.id, id));
    return portfolio;
  }

  async getUserPortfolios(userId: string): Promise<Portfolio[]> {
    return await db
      .select()
      .from(portfolios)
      .where(eq(portfolios.userId, userId))
      .orderBy(desc(portfolios.createdAt));
  }

  async getOrCreateUserPortfolio(userId: string): Promise<Portfolio> {
    // Try to get existing portfolio
    const [existing] = await db
      .select()
      .from(portfolios)
      .where(eq(portfolios.userId, userId))
      .limit(1);
    
    if (existing) {
      return existing;
    }
    
    // Create new portfolio if none exists
    // The unique constraint on userId ensures only one portfolio per user
    try {
      const [newPortfolio] = await db
        .insert(portfolios)
        .values({
          userId,
          name: 'My Portfolio',
          description: 'My creative works'
        })
        .returning();
      return newPortfolio;
    } catch (error: any) {
      // If constraint violation, another request created it - fetch it
      if (error.code === '23505') { // PostgreSQL unique constraint violation
        const [portfolio] = await db
          .select()
          .from(portfolios)
          .where(eq(portfolios.userId, userId))
          .limit(1);
        return portfolio!;
      }
      throw error;
    }
  }

  async updatePortfolio(id: string, userId: string, updates: Partial<InsertPortfolio>): Promise<Portfolio> {
    const [updatedPortfolio] = await db
      .update(portfolios)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(
        eq(portfolios.id, id),
        eq(portfolios.userId, userId)
      ))
      .returning();
    return updatedPortfolio;
  }

  async deletePortfolio(id: string, userId: string): Promise<void> {
    await db
      .delete(portfolios)
      .where(and(
        eq(portfolios.id, id),
        eq(portfolios.userId, userId)
      ));
  }

  // Portfolio file operations
  async addPortfolioFile(file: InsertPortfolioFile): Promise<PortfolioFile> {
    const [newFile] = await db
      .insert(portfolioFiles)
      .values(file)
      .returning();
    return newFile;
  }

  async getPortfolioFiles(portfolioId: string): Promise<PortfolioFile[]> {
    return await db
      .select()
      .from(portfolioFiles)
      .where(eq(portfolioFiles.portfolioId, portfolioId))
      .orderBy(desc(portfolioFiles.uploadedAt));
  }

  async getPortfolioFile(id: string): Promise<PortfolioFile | undefined> {
    const [file] = await db
      .select()
      .from(portfolioFiles)
      .where(eq(portfolioFiles.id, id));
    return file;
  }

  async updatePortfolioFile(id: string, portfolioId: string, updates: Partial<InsertPortfolioFile>): Promise<PortfolioFile> {
    const [updatedFile] = await db
      .update(portfolioFiles)
      .set(updates)
      .where(and(
        eq(portfolioFiles.id, id),
        eq(portfolioFiles.portfolioId, portfolioId)
      ))
      .returning();
    return updatedFile;
  }

  async markPortfolioFileAsSold(fileId: string, userId: string, isSold: boolean): Promise<PortfolioFile | undefined> {
    // First check if the user owns this portfolio file
    const [existingFile] = await db
      .select()
      .from(portfolioFiles)
      .innerJoin(portfolios, eq(portfolioFiles.portfolioId, portfolios.id))
      .where(and(
        eq(portfolioFiles.id, fileId),
        eq(portfolios.userId, userId)
      ));

    if (!existingFile) {
      return undefined; // User doesn't own this file
    }

    const [updatedFile] = await db
      .update(portfolioFiles)
      .set({ isSold })
      .where(eq(portfolioFiles.id, fileId))
      .returning();
    
    return updatedFile;
  }

  async deletePortfolioFile(id: string, portfolioId: string): Promise<void> {
    await db
      .delete(portfolioFiles)
      .where(and(
        eq(portfolioFiles.id, id),
        eq(portfolioFiles.portfolioId, portfolioId)
      ));
  }

  async getPublicPortfolioFiles(category?: string, searchQuery?: string, sortBy?: string, limit: number = 50, artistId?: string): Promise<PortfolioFile[]> {
    // Build where conditions
    let whereConditions = [eq(portfolioFiles.isPublic, true)];

    // Add artist filter
    if (artistId) {
      whereConditions.push(eq(portfolios.userId, artistId));
    }

    // Add category filter
    if (category && category !== 'all') {
      whereConditions.push(eq(portfolioFiles.category, category));
    }

    // Add search filter
    if (searchQuery) {
      whereConditions.push(
        or(
          ilike(portfolioFiles.title, `%${searchQuery}%`),
          ilike(portfolioFiles.description, `%${searchQuery}%`),
          ilike(users.firstName, `%${searchQuery}%`)
        )!
      );
    }

    const query = db
      .select({
        id: portfolioFiles.id,
        portfolioId: portfolioFiles.portfolioId,
        fileName: portfolioFiles.fileName,
        fileUrl: portfolioFiles.fileUrl,
        fileType: portfolioFiles.fileType,
        fileSize: portfolioFiles.fileSize,
        duration: portfolioFiles.duration,
        title: portfolioFiles.title,
        description: portfolioFiles.description,
        category: portfolioFiles.category,
        price: portfolioFiles.price,
        isPublic: portfolioFiles.isPublic,
        isSold: portfolioFiles.isSold,
        metadata: portfolioFiles.metadata,
        thumbnailUrl: portfolioFiles.thumbnailUrl,
        cartStatus: portfolioFiles.cartStatus,
        reservedBy: portfolioFiles.reservedBy,
        reservedAt: portfolioFiles.reservedAt,
        isDeleted: portfolioFiles.isDeleted,
        deletedAt: portfolioFiles.deletedAt,
        deletedBy: portfolioFiles.deletedBy,
        uploadedAt: portfolioFiles.uploadedAt,
        artistName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        artistId: users.id,
      })
      .from(portfolioFiles)
      .innerJoin(portfolios, eq(portfolioFiles.portfolioId, portfolios.id))
      .innerJoin(users, eq(portfolios.userId, users.id))
      .where(and(...whereConditions))
      .orderBy(desc(portfolioFiles.uploadedAt))
      .limit(limit);

    return await query;
  }

  async getUserPublicPortfolioFiles(userId: string): Promise<PortfolioFile[]> {
    const whereConditions = [
      eq(portfolioFiles.isPublic, true),
      eq(portfolios.userId, userId),
      eq(portfolioFiles.isDeleted, false)
    ];

    const query = db
      .select({
        id: portfolioFiles.id,
        portfolioId: portfolioFiles.portfolioId,
        fileName: portfolioFiles.fileName,
        fileUrl: portfolioFiles.fileUrl,
        fileType: portfolioFiles.fileType,
        fileSize: portfolioFiles.fileSize,
        duration: portfolioFiles.duration,
        title: portfolioFiles.title,
        description: portfolioFiles.description,
        category: portfolioFiles.category,
        price: portfolioFiles.price,
        isPublic: portfolioFiles.isPublic,
        isSold: portfolioFiles.isSold,
        metadata: portfolioFiles.metadata,
        thumbnailUrl: portfolioFiles.thumbnailUrl,
        cartStatus: portfolioFiles.cartStatus,
        reservedBy: portfolioFiles.reservedBy,
        reservedAt: portfolioFiles.reservedAt,
        isDeleted: portfolioFiles.isDeleted,
        deletedAt: portfolioFiles.deletedAt,
        deletedBy: portfolioFiles.deletedBy,
        uploadedAt: portfolioFiles.uploadedAt,
        artistName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        artistId: users.id,
      })
      .from(portfolioFiles)
      .innerJoin(portfolios, eq(portfolioFiles.portfolioId, portfolios.id))
      .innerJoin(users, eq(portfolios.userId, users.id))
      .where(and(...whereConditions))
      .orderBy(desc(portfolioFiles.uploadedAt));

    return await query;
  }

  async getUserAllPortfolioFiles(userId: string): Promise<PortfolioFile[]> {
    const whereConditions = [
      eq(portfolios.userId, userId)
    ];

    const query = db
      .select({
        id: portfolioFiles.id,
        portfolioId: portfolioFiles.portfolioId,
        fileName: portfolioFiles.fileName,
        fileUrl: portfolioFiles.fileUrl,
        fileType: portfolioFiles.fileType,
        fileSize: portfolioFiles.fileSize,
        duration: portfolioFiles.duration,
        title: portfolioFiles.title,
        description: portfolioFiles.description,
        category: portfolioFiles.category,
        price: portfolioFiles.price,
        isPublic: portfolioFiles.isPublic,
        isSold: portfolioFiles.isSold,
        metadata: portfolioFiles.metadata,
        thumbnailUrl: portfolioFiles.thumbnailUrl,
        cartStatus: portfolioFiles.cartStatus,
        reservedBy: portfolioFiles.reservedBy,
        reservedAt: portfolioFiles.reservedAt,
        isDeleted: portfolioFiles.isDeleted,
        deletedAt: portfolioFiles.deletedAt,
        deletedBy: portfolioFiles.deletedBy,
        uploadedAt: portfolioFiles.uploadedAt,
        artistName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        artistId: users.id,
      })
      .from(portfolioFiles)
      .innerJoin(portfolios, eq(portfolioFiles.portfolioId, portfolios.id))
      .innerJoin(users, eq(portfolios.userId, users.id))
      .where(and(...whereConditions))
      .orderBy(desc(portfolioFiles.uploadedAt));

    return await query;
  }

  async reservePortfolioFile(fileId: string, userId: string): Promise<{ success: boolean; message?: string; file?: PortfolioFile }> {
    // Check if the file exists and is available
    const [file] = await db
      .select()
      .from(portfolioFiles)
      .where(eq(portfolioFiles.id, fileId));

    if (!file) {
      return { success: false, message: "Artwork not found" };
    }

    // Check if already reserved or sold
    if (file.cartStatus === 'pending' && file.reservedBy !== userId) {
      return { success: false, message: "This artwork is already in someone else's cart" };
    }

    if (file.cartStatus === 'sold' || file.isSold) {
      return { success: false, message: "This artwork has already been sold" };
    }

    // Reserve the file
    const [updatedFile] = await db
      .update(portfolioFiles)
      .set({
        cartStatus: 'pending',
        reservedBy: userId,
        reservedAt: new Date()
      })
      .where(eq(portfolioFiles.id, fileId))
      .returning();

    return { success: true, file: updatedFile };
  }

  async unreservePortfolioFile(fileId: string, userId: string): Promise<{ success: boolean; message?: string }> {
    // Check if the file exists and is reserved by this user
    const [file] = await db
      .select()
      .from(portfolioFiles)
      .where(eq(portfolioFiles.id, fileId));

    if (!file) {
      return { success: false, message: "Artwork not found" };
    }

    if (file.reservedBy !== userId) {
      return { success: false, message: "You don't have permission to unreserve this artwork" };
    }

    // Unreserve the file
    await db
      .update(portfolioFiles)
      .set({
        cartStatus: 'available',
        reservedBy: null,
        reservedAt: null
      })
      .where(eq(portfolioFiles.id, fileId));

    return { success: true };
  }

  // User document operations
  async addUserDocument(document: InsertUserDocument): Promise<UserDocument> {
    const [newDocument] = await db
      .insert(userDocuments)
      .values(document)
      .returning();
    return newDocument;
  }

  async getUserDocuments(userId: string, documentType?: string): Promise<UserDocument[]> {
    if (documentType) {
      return await db
        .select()
        .from(userDocuments)
        .where(and(
          eq(userDocuments.userId, userId),
          eq(userDocuments.documentType, documentType)
        ))
        .orderBy(desc(userDocuments.uploadedAt));
    }

    return await db
      .select()
      .from(userDocuments)
      .where(eq(userDocuments.userId, userId))
      .orderBy(desc(userDocuments.uploadedAt));
  }

  async getUserDocument(id: string): Promise<UserDocument | undefined> {
    const [document] = await db
      .select()
      .from(userDocuments)
      .where(eq(userDocuments.id, id));
    return document;
  }

  async updateUserDocument(id: string, userId: string, updates: Partial<InsertUserDocument>): Promise<UserDocument> {
    const [updatedDocument] = await db
      .update(userDocuments)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(
        eq(userDocuments.id, id),
        eq(userDocuments.userId, userId)
      ))
      .returning();
    return updatedDocument;
  }

  async deleteUserDocument(id: string, userId: string): Promise<void> {
    await db
      .delete(userDocuments)
      .where(and(
        eq(userDocuments.id, id),
        eq(userDocuments.userId, userId)
      ));
  }

  async setActiveDocument(id: string, userId: string, documentType: string): Promise<void> {
    // First, set all documents of this type to inactive
    await db
      .update(userDocuments)
      .set({ isActive: false, updatedAt: new Date() })
      .where(and(
        eq(userDocuments.userId, userId),
        eq(userDocuments.documentType, documentType)
      ));

    // Then set the specified document as active
    await db
      .update(userDocuments)
      .set({ isActive: true, updatedAt: new Date() })
      .where(and(
        eq(userDocuments.id, id),
        eq(userDocuments.userId, userId)
      ));
  }

  // Job operations
  async createJob(job: InsertJob): Promise<Job> {
    const [newJob] = await db
      .insert(jobs)
      .values(job)
      .returning();
    return newJob;
  }

  async getJobs(limit = 20, offset = 0): Promise<Job[]> {
    return await db
      .select()
      .from(jobs)
      .where(eq(jobs.isActive, true))
      .limit(limit)
      .offset(offset)
      .orderBy(desc(jobs.createdAt));
  }

  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db
      .select()
      .from(jobs)
      .where(eq(jobs.id, id));
    return job;
  }

  async updateJob(id: string, job: Partial<InsertJob>): Promise<Job> {
    const [updatedJob] = await db
      .update(jobs)
      .set({ ...job, updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    return updatedJob;
  }

  async deleteJob(id: string): Promise<void> {
    await db.delete(jobs).where(eq(jobs.id, id));
  }

  async searchJobs(query?: string, jobType?: string, location?: string): Promise<Job[]> {
    let conditions = [eq(jobs.isActive, true)];
    
    if (query) {
      const searchCondition = or(
        ilike(jobs.title, `%${query}%`),
        ilike(jobs.description, `%${query}%`),
        ilike(jobs.company, `%${query}%`)
      );
      if (searchCondition) {
        conditions.push(searchCondition);
      }
    }
    
    if (jobType) {
      conditions.push(eq(jobs.jobType, jobType));
    }
    
    if (location) {
      conditions.push(ilike(jobs.location, `%${location}%`));
    }

    return await db
      .select()
      .from(jobs)
      .where(and(...conditions))
      .orderBy(desc(jobs.createdAt));
  }

  async getUserJobs(employerId: string): Promise<Job[]> {
    return await db
      .select()
      .from(jobs)
      .where(eq(jobs.employerId, employerId))
      .orderBy(desc(jobs.createdAt));
  }

  // Application operations
  async createApplication(application: InsertApplication): Promise<Application> {
    const [newApplication] = await db
      .insert(applications)
      .values(application as any)
      .returning();
    
    // Increment applications count
    await db
      .update(jobs)
      .set({ applicationsCount: sql`${jobs.applicationsCount} + 1` })
      .where(eq(jobs.id, application.jobId));
    
    return newApplication;
  }

  async getJobApplications(jobId: string): Promise<any[]> {
    const result = await db
      .select({
        id: applications.id,
        jobId: applications.jobId,
        artistId: applications.artistId,
        coverLetter: applications.coverLetter,
        proposedRate: applications.proposedRate,
        status: applications.status,
        createdAt: applications.createdAt,
        updatedAt: applications.updatedAt,
        artistName: sql<string>`concat(${users.firstName}, ' ', ${users.lastName})`,
        artistEmail: users.email,
      })
      .from(applications)
      .leftJoin(users, eq(applications.artistId, users.id))
      .where(eq(applications.jobId, jobId))
      .orderBy(desc(applications.createdAt));
    
    return result;
  }

  async getUserApplications(artistId: string): Promise<Application[]> {
    return await db
      .select()
      .from(applications)
      .where(eq(applications.artistId, artistId))
      .orderBy(desc(applications.createdAt));
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application> {
    const [updatedApplication] = await db
      .update(applications)
      .set({ status, updatedAt: new Date() })
      .where(eq(applications.id, id))
      .returning();
    return updatedApplication;
  }

  // Commission operations
  async createCommission(commission: InsertCommission): Promise<Commission> {
    const [newCommission] = await db
      .insert(commissions)
      .values(commission)
      .returning();
    return newCommission;
  }

  async getCommissions(limit = 20, offset = 0): Promise<Commission[]> {
    return await db
      .select()
      .from(commissions)
      .where(eq(commissions.status, 'open'))
      .limit(limit)
      .offset(offset)
      .orderBy(desc(commissions.createdAt));
  }

  async getUserCommissions(userId: string, type: 'client' | 'artist'): Promise<Commission[]> {
    const condition = type === 'client' 
      ? eq(commissions.clientId, userId)
      : eq(commissions.artistId, userId);
    
    return await db
      .select()
      .from(commissions)
      .where(condition)
      .orderBy(desc(commissions.createdAt));
  }

  async updateCommissionStatus(id: string, status: string): Promise<Commission> {
    const [updatedCommission] = await db
      .update(commissions)
      .set({ status, updatedAt: new Date() })
      .where(eq(commissions.id, id))
      .returning();
    return updatedCommission;
  }

  async updateCommission(id: string, clientId: string, updates: Partial<InsertCommission>): Promise<Commission> {
    const [updatedCommission] = await db
      .update(commissions)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(commissions.id, id), eq(commissions.clientId, clientId)))
      .returning();
    
    if (!updatedCommission) {
      throw new Error('Commission not found or unauthorized');
    }
    
    return updatedCommission;
  }

  async deleteCommission(id: string, clientId: string): Promise<void> {
    const result = await db
      .delete(commissions)
      .where(and(eq(commissions.id, id), eq(commissions.clientId, clientId)))
      .returning();
    
    if (result.length === 0) {
      throw new Error('Commission not found or unauthorized');
    }
  }

  // Message operations
  async sendMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getConversation(userId1: string, userId2: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
          and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
        )
      )
      .orderBy(messages.createdAt);
  }

  async getUserMessages(userId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(
          eq(messages.senderId, userId),
          eq(messages.receiverId, userId)
        )
      )
      .orderBy(desc(messages.createdAt));
  }

  async markMessageAsRead(id: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(eq(messages.id, id));
  }

  // Forum post operations
  async createForumPost(post: InsertForumPost): Promise<ForumPost> {
    const [newPost] = await db
      .insert(forumPosts)
      .values(post)
      .returning();
    return newPost;
  }

  async getForumPosts(category?: string, limit: number = 50, offset: number = 0): Promise<ForumPost[]> {
    let query = db
      .select()
      .from(forumPosts)
      .orderBy(desc(forumPosts.createdAt))
      .limit(limit)
      .offset(offset);

    if (category && category !== 'all') {
      return await query.where(eq(forumPosts.category, category));
    }

    return await query;
  }

  async getForumPost(id: string): Promise<ForumPost | undefined> {
    const [post] = await db
      .select()
      .from(forumPosts)
      .where(eq(forumPosts.id, id));
    return post;
  }

  async getUserForumPosts(userId: string): Promise<ForumPost[]> {
    return await db
      .select()
      .from(forumPosts)
      .where(eq(forumPosts.userId, userId))
      .orderBy(desc(forumPosts.createdAt));
  }

  async updateForumPost(id: string, userId: string, updates: { title: string; content: string }): Promise<ForumPost> {
    const post = await this.getForumPost(id);
    if (!post) {
      throw new Error('Forum post not found');
    }
    if (post.userId !== userId) {
      throw new Error('You can only edit your own posts');
    }
    const [updatedPost] = await db
      .update(forumPosts)
      .set({ title: updates.title, content: updates.content, updatedAt: new Date() })
      .where(eq(forumPosts.id, id))
      .returning();
    return updatedPost;
  }

  async deleteForumPost(id: string, userId: string, isAdmin: boolean = false): Promise<void> {
    const post = await this.getForumPost(id);
    if (!post) {
      throw new Error('Forum post not found');
    }
    if (post.userId !== userId && !isAdmin) {
      throw new Error('You can only delete your own posts');
    }
    await db.delete(forumPosts).where(eq(forumPosts.id, id));
  }

  // Forum category operations
  async createForumCategory(category: InsertForumCategory): Promise<ForumCategory> {
    const [newCategory] = await db.insert(forumCategories).values(category).returning();
    return newCategory;
  }

  async getForumCategories(): Promise<ForumCategory[]> {
    return await db.select().from(forumCategories).orderBy(forumCategories.createdAt);
  }

  async getForumCategory(id: string): Promise<ForumCategory | undefined> {
    const [category] = await db.select().from(forumCategories).where(eq(forumCategories.id, id));
    return category;
  }

  async deleteForumCategory(id: string, userRole: string): Promise<void> {
    const category = await this.getForumCategory(id);
    if (!category) {
      throw new Error('Forum category not found');
    }
    if (category.isDefault) {
      throw new Error('Cannot delete default categories');
    }
    if (userRole !== 'admin') {
      throw new Error('Only admins can delete categories');
    }
    await db.delete(forumCategories).where(eq(forumCategories.id, id));
  }

  // Forum comment operations
  async createForumComment(comment: InsertForumComment): Promise<ForumComment> {
    const [newComment] = await db.insert(forumComments).values(comment).returning();
    // Increment reply count on the post
    await db.update(forumPosts)
      .set({ replyCount: sql`${forumPosts.replyCount} + 1` })
      .where(eq(forumPosts.id, comment.postId));
    return newComment;
  }

  async getForumComments(postId: string): Promise<ForumComment[]> {
    return await db.select().from(forumComments)
      .where(eq(forumComments.postId, postId))
      .orderBy(forumComments.createdAt);
  }

  async deleteForumComment(id: string, userId: string): Promise<void> {
    const [comment] = await db.select().from(forumComments).where(eq(forumComments.id, id));
    if (!comment) {
      throw new Error('Comment not found');
    }
    if (comment.userId !== userId) {
      throw new Error('You can only delete your own comments');
    }
    await db.delete(forumComments).where(eq(forumComments.id, id));
    // Decrement reply count on the post
    await db.update(forumPosts)
      .set({ replyCount: sql`GREATEST(${forumPosts.replyCount} - 1, 0)` })
      .where(eq(forumPosts.id, comment.postId));
  }

  // Page content operations
  async getPageContent(pageSlug: string): Promise<PageContent[]> {
    return await db
      .select()
      .from(pageContent)
      .where(eq(pageContent.pageSlug, pageSlug))
      .orderBy(pageContent.sectionKey);
  }

  async getPageContentSection(pageSlug: string, sectionKey: string): Promise<PageContent | undefined> {
    const [content] = await db
      .select()
      .from(pageContent)
      .where(
        and(
          eq(pageContent.pageSlug, pageSlug),
          eq(pageContent.sectionKey, sectionKey)
        )
      );
    return content;
  }

  async upsertPageContent(content: InsertPageContent): Promise<PageContent> {
    const existing = await this.getPageContentSection(content.pageSlug, content.sectionKey);
    
    if (existing) {
      const [updated] = await db
        .update(pageContent)
        .set({
          content: content.content,
          contentType: content.contentType,
          isAdminOnly: content.isAdminOnly,
          lastEditedBy: content.lastEditedBy,
          updatedAt: new Date(),
        })
        .where(eq(pageContent.id, existing.id))
        .returning();
      return updated;
    } else {
      const [newContent] = await db
        .insert(pageContent)
        .values(content)
        .returning();
      return newContent;
    }
  }

  async deletePageContent(pageSlug: string, sectionKey: string): Promise<void> {
    await db
      .delete(pageContent)
      .where(
        and(
          eq(pageContent.pageSlug, pageSlug),
          eq(pageContent.sectionKey, sectionKey)
        )
      );
  }

  // Application status history operations
  async addApplicationStatusHistory(history: InsertApplicationStatusHistory): Promise<ApplicationStatusHistory> {
    const [newHistory] = await db.insert(applicationStatusHistory).values(history).returning();
    return newHistory;
  }

  async getApplicationStatusHistory(applicationId: string): Promise<ApplicationStatusHistory[]> {
    return await db.select().from(applicationStatusHistory)
      .where(eq(applicationStatusHistory.applicationId, applicationId))
      .orderBy(desc(applicationStatusHistory.createdAt));
  }

  // Saved entities (favorites) operations
  async saveEntity(entity: InsertSavedEntity): Promise<SavedEntity> {
    const existing = await db.select().from(savedEntities)
      .where(and(
        eq(savedEntities.userId, entity.userId),
        eq(savedEntities.targetType, entity.targetType),
        eq(savedEntities.targetId, entity.targetId)
      ));
    if (existing.length > 0) {
      return existing[0];
    }
    const [saved] = await db.insert(savedEntities).values(entity).returning();
    return saved;
  }

  async unsaveEntity(userId: string, targetType: string, targetId: string): Promise<void> {
    await db.delete(savedEntities)
      .where(and(
        eq(savedEntities.userId, userId),
        eq(savedEntities.targetType, targetType),
        eq(savedEntities.targetId, targetId)
      ));
  }

  async getSavedEntities(userId: string, targetType?: string): Promise<SavedEntity[]> {
    if (targetType) {
      return await db.select().from(savedEntities)
        .where(and(eq(savedEntities.userId, userId), eq(savedEntities.targetType, targetType)))
        .orderBy(desc(savedEntities.createdAt));
    }
    return await db.select().from(savedEntities)
      .where(eq(savedEntities.userId, userId))
      .orderBy(desc(savedEntities.createdAt));
  }

  async isEntitySaved(userId: string, targetType: string, targetId: string): Promise<boolean> {
    const [result] = await db.select().from(savedEntities)
      .where(and(
        eq(savedEntities.userId, userId),
        eq(savedEntities.targetType, targetType),
        eq(savedEntities.targetId, targetId)
      ));
    return !!result;
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async getUserNotifications(userId: string, unreadOnly = false): Promise<Notification[]> {
    if (unreadOnly) {
      return await db.select().from(notifications)
        .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)))
        .orderBy(desc(notifications.createdAt));
    }
    return await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(id: string, userId: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return Number(result[0]?.count || 0);
  }

  // Forum subscription operations
  async subscribeToPost(subscription: InsertForumSubscription): Promise<ForumSubscription> {
    const existing = await db.select().from(forumSubscriptions)
      .where(and(
        eq(forumSubscriptions.userId, subscription.userId),
        eq(forumSubscriptions.postId, subscription.postId)
      ));
    if (existing.length > 0) {
      return existing[0];
    }
    const [newSub] = await db.insert(forumSubscriptions).values(subscription).returning();
    return newSub;
  }

  async unsubscribeFromPost(userId: string, postId: string): Promise<void> {
    await db.delete(forumSubscriptions)
      .where(and(eq(forumSubscriptions.userId, userId), eq(forumSubscriptions.postId, postId)));
  }

  async getPostSubscribers(postId: string): Promise<ForumSubscription[]> {
    return await db.select().from(forumSubscriptions)
      .where(eq(forumSubscriptions.postId, postId));
  }

  async isSubscribedToPost(userId: string, postId: string): Promise<boolean> {
    const [result] = await db.select().from(forumSubscriptions)
      .where(and(eq(forumSubscriptions.userId, userId), eq(forumSubscriptions.postId, postId)));
    return !!result;
  }

  // Portfolio view/analytics operations
  async recordPortfolioView(view: InsertPortfolioView): Promise<PortfolioView> {
    const [newView] = await db.insert(portfolioViews).values(view).returning();
    return newView;
  }

  async getPortfolioViewCount(portfolioFileId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(portfolioViews)
      .where(eq(portfolioViews.portfolioFileId, portfolioFileId));
    return Number(result[0]?.count || 0);
  }

  async getPortfolioAnalytics(userId: string): Promise<{ totalViews: number; fileViews: { fileId: string; views: number }[] }> {
    const userPortfolios = await this.getUserPortfolios(userId);
    if (userPortfolios.length === 0) {
      return { totalViews: 0, fileViews: [] };
    }
    
    const portfolioId = userPortfolios[0].id;
    const files = await this.getPortfolioFiles(portfolioId);
    
    let totalViews = 0;
    const fileViews: { fileId: string; views: number }[] = [];
    
    for (const file of files) {
      const viewCount = await this.getPortfolioViewCount(file.id);
      totalViews += viewCount;
      fileViews.push({ fileId: file.id, views: viewCount });
    }
    
    return { totalViews, fileViews };
  }

  // Artist review operations
  async createArtistReview(review: InsertArtistReview): Promise<ArtistReview> {
    const [newReview] = await db.insert(artistReviews).values(review).returning();
    return newReview;
  }

  async getArtistReviews(artistId: string): Promise<ArtistReview[]> {
    return await db.select().from(artistReviews)
      .where(and(eq(artistReviews.artistId, artistId), eq(artistReviews.isPublic, true)))
      .orderBy(desc(artistReviews.createdAt));
  }

  async getArtistAverageRating(artistId: string): Promise<number> {
    const result = await db.select({ avg: sql<number>`avg(rating)` })
      .from(artistReviews)
      .where(and(eq(artistReviews.artistId, artistId), eq(artistReviews.isPublic, true)));
    return Number(result[0]?.avg || 0);
  }

  // Commission milestone operations
  async createCommissionMilestone(milestone: InsertCommissionMilestone): Promise<CommissionMilestone> {
    const [newMilestone] = await db.insert(commissionMilestones).values(milestone).returning();
    return newMilestone;
  }

  async getCommissionMilestones(commissionId: string): Promise<CommissionMilestone[]> {
    return await db.select().from(commissionMilestones)
      .where(eq(commissionMilestones.commissionId, commissionId))
      .orderBy(commissionMilestones.sortOrder);
  }

  async updateCommissionMilestone(id: string, updates: Partial<InsertCommissionMilestone>): Promise<CommissionMilestone> {
    const [updated] = await db.update(commissionMilestones)
      .set(updates)
      .where(eq(commissionMilestones.id, id))
      .returning();
    return updated;
  }

  async deleteCommissionMilestone(id: string): Promise<void> {
    await db.delete(commissionMilestones).where(eq(commissionMilestones.id, id));
  }

  // Invoice operations
  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const [newInvoice] = await db.insert(invoices).values(invoice).returning();
    return newInvoice;
  }

  async getUserInvoices(userId: string, type: 'issued' | 'received'): Promise<Invoice[]> {
    const field = type === 'issued' ? invoices.issuerId : invoices.recipientId;
    return await db.select().from(invoices)
      .where(eq(field, userId))
      .orderBy(desc(invoices.createdAt));
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice;
  }

  async updateInvoiceStatus(id: string, status: string): Promise<Invoice> {
    const updates: Partial<Invoice> = { status, updatedAt: new Date() };
    if (status === 'paid') {
      updates.paidAt = new Date();
    }
    const [updated] = await db.update(invoices)
      .set(updates)
      .where(eq(invoices.id, id))
      .returning();
    return updated;
  }

  // Contract template operations
  async createContractTemplate(template: InsertContractTemplate): Promise<ContractTemplate> {
    const [newTemplate] = await db.insert(contractTemplates).values(template).returning();
    return newTemplate;
  }

  async getContractTemplates(category?: string): Promise<ContractTemplate[]> {
    if (category) {
      return await db.select().from(contractTemplates)
        .where(eq(contractTemplates.category, category))
        .orderBy(desc(contractTemplates.createdAt));
    }
    return await db.select().from(contractTemplates)
      .orderBy(desc(contractTemplates.createdAt));
  }

  async getPublicContractTemplates(): Promise<ContractTemplate[]> {
    return await db.select().from(contractTemplates)
      .where(or(eq(contractTemplates.isPublic, true), eq(contractTemplates.isSystemTemplate, true)))
      .orderBy(desc(contractTemplates.createdAt));
  }

  // Contract operations
  async createContract(contract: InsertContract): Promise<Contract> {
    const [newContract] = await db.insert(contracts).values(contract).returning();
    // Increment template usage count if applicable
    if (contract.templateId) {
      await db.update(contractTemplates)
        .set({ usageCount: sql`${contractTemplates.usageCount} + 1` })
        .where(eq(contractTemplates.id, contract.templateId));
    }
    return newContract;
  }

  async getUserContracts(userId: string): Promise<Contract[]> {
    return await db.select().from(contracts)
      .where(or(eq(contracts.creatorId, userId), eq(contracts.counterpartyId, userId)))
      .orderBy(desc(contracts.createdAt));
  }

  async getContract(id: string): Promise<Contract | undefined> {
    const [contract] = await db.select().from(contracts).where(eq(contracts.id, id));
    return contract;
  }

  async signContract(id: string, userId: string): Promise<Contract> {
    const contract = await this.getContract(id);
    if (!contract) {
      throw new Error('Contract not found');
    }
    
    const updates: Partial<Contract> = { updatedAt: new Date() };
    if (contract.creatorId === userId) {
      updates.creatorSignedAt = new Date();
    } else if (contract.counterpartyId === userId) {
      updates.counterpartySignedAt = new Date();
    } else {
      throw new Error('You are not a party to this contract');
    }
    
    // Check if both parties have signed
    const creatorSigned = updates.creatorSignedAt || contract.creatorSignedAt;
    const counterpartySigned = updates.counterpartySignedAt || contract.counterpartySignedAt;
    if (creatorSigned && counterpartySigned) {
      updates.status = 'signed';
    } else {
      updates.status = 'pending_signature';
    }
    
    const [updated] = await db.update(contracts)
      .set(updates)
      .where(eq(contracts.id, id))
      .returning();
    return updated;
  }

  // Password reset operations
  async createPasswordResetToken(data: InsertPasswordResetToken): Promise<PasswordResetToken> {
    const [token] = await db.insert(passwordResetTokens).values(data).returning();
    return token;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    const [result] = await db.select().from(passwordResetTokens)
      .where(and(eq(passwordResetTokens.token, token), sql`${passwordResetTokens.usedAt} IS NULL`));
    return result;
  }

  async markPasswordResetTokenUsed(id: string): Promise<void> {
    await db.update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(eq(passwordResetTokens.id, id));
  }

  // Consent tracking operations
  async recordConsent(data: InsertConsentRecord): Promise<ConsentRecord> {
    const [record] = await db.insert(consentRecords).values(data).returning();
    return record;
  }

  async getUserConsents(userId: string): Promise<ConsentRecord[]> {
    return await db.select().from(consentRecords)
      .where(eq(consentRecords.userId, userId))
      .orderBy(desc(consentRecords.acceptedAt));
  }

  // Audit log operations
  async createAuditLog(data: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db.insert(auditLogs).values(data).returning();
    return log;
  }

  async getAuditLogs(filters?: { actorId?: string; action?: string; targetType?: string; limit?: number; offset?: number }): Promise<AuditLog[]> {
    const conditions = [];
    if (filters?.actorId) conditions.push(eq(auditLogs.actorId, filters.actorId));
    if (filters?.action) conditions.push(eq(auditLogs.action, filters.action));
    if (filters?.targetType) conditions.push(eq(auditLogs.targetType, filters.targetType));

    const query = db.select().from(auditLogs);
    if (conditions.length > 0) {
      return await query.where(and(...conditions))
        .orderBy(desc(auditLogs.createdAt))
        .limit(filters?.limit || 100)
        .offset(filters?.offset || 0);
    }
    return await query
      .orderBy(desc(auditLogs.createdAt))
      .limit(filters?.limit || 100)
      .offset(filters?.offset || 0);
  }

  // Report operations
  async createReport(data: InsertReport): Promise<Report> {
    const [report] = await db.insert(reports).values(data).returning();
    return report;
  }

  async getReports(status?: string, limit = 50, offset = 0): Promise<Report[]> {
    if (status) {
      return await db.select().from(reports)
        .where(eq(reports.status, status))
        .orderBy(desc(reports.createdAt))
        .limit(limit).offset(offset);
    }
    return await db.select().from(reports)
      .orderBy(desc(reports.createdAt))
      .limit(limit).offset(offset);
  }

  async getReport(id: string): Promise<Report | undefined> {
    const [report] = await db.select().from(reports).where(eq(reports.id, id));
    return report;
  }

  async resolveReport(id: string, resolvedBy: string, status: string, note?: string): Promise<Report> {
    const [updated] = await db.update(reports)
      .set({ resolvedBy, status, resolutionNote: note || null, resolvedAt: new Date() })
      .where(eq(reports.id, id))
      .returning();
    return updated;
  }

  // Ban operations
  async createBan(data: InsertBan): Promise<Ban> {
    const [ban] = await db.insert(bans).values(data).returning();
    await db.update(users).set({ isActive: false }).where(eq(users.id, data.userId));
    return ban;
  }

  async getUserBans(userId: string): Promise<Ban[]> {
    return await db.select().from(bans)
      .where(eq(bans.userId, userId))
      .orderBy(desc(bans.createdAt));
  }

  async getActiveBan(userId: string): Promise<Ban | undefined> {
    const [ban] = await db.select().from(bans)
      .where(and(eq(bans.userId, userId), eq(bans.isActive, true)));
    return ban;
  }

  async deactivateBan(id: string): Promise<Ban> {
    const [ban] = await db.update(bans)
      .set({ isActive: false })
      .where(eq(bans.id, id))
      .returning();
    if (ban) {
      await db.update(users).set({ isActive: true }).where(eq(users.id, ban.userId));
    }
    return ban;
  }

  // Appeal operations
  async createAppeal(data: InsertAppeal): Promise<Appeal> {
    const [appeal] = await db.insert(appeals).values(data).returning();
    return appeal;
  }

  async getAppeals(status?: string): Promise<Appeal[]> {
    if (status) {
      return await db.select().from(appeals)
        .where(eq(appeals.status, status))
        .orderBy(desc(appeals.createdAt));
    }
    return await db.select().from(appeals).orderBy(desc(appeals.createdAt));
  }

  async reviewAppeal(id: string, reviewedBy: string, status: string, note?: string): Promise<Appeal> {
    const [updated] = await db.update(appeals)
      .set({ reviewedBy, status, reviewNote: note || null, reviewedAt: new Date() })
      .where(eq(appeals.id, id))
      .returning();
    if (status === 'approved') {
      const appeal = await this.getAppeals();
      const found = appeal.find(a => a.id === id);
      if (found) {
        await this.deactivateBan(found.banId);
      }
    }
    return updated;
  }

  // Payment transaction operations
  async createPaymentTransaction(data: InsertPaymentTransaction): Promise<PaymentTransaction> {
    const [transaction] = await db.insert(paymentTransactions).values(data).returning();
    return transaction;
  }

  async getPaymentTransaction(id: string): Promise<PaymentTransaction | undefined> {
    const [transaction] = await db.select().from(paymentTransactions)
      .where(eq(paymentTransactions.id, id));
    return transaction;
  }

  async getPaymentTransactionByStripeId(stripePaymentIntentId: string): Promise<PaymentTransaction | undefined> {
    const [transaction] = await db.select().from(paymentTransactions)
      .where(eq(paymentTransactions.stripePaymentIntentId, stripePaymentIntentId));
    return transaction;
  }

  async getPaymentTransactionByIdempotencyKey(key: string): Promise<PaymentTransaction | undefined> {
    const [transaction] = await db.select().from(paymentTransactions)
      .where(eq(paymentTransactions.idempotencyKey, key));
    return transaction;
  }

  async updatePaymentTransaction(id: string, updates: Partial<PaymentTransaction>): Promise<PaymentTransaction> {
    const [updated] = await db.update(paymentTransactions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(paymentTransactions.id, id))
      .returning();
    return updated;
  }

  async getUserPaymentTransactions(userId: string): Promise<PaymentTransaction[]> {
    return await db.select().from(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId))
      .orderBy(desc(paymentTransactions.createdAt));
  }

  // Refund operations
  async createRefund(data: InsertRefund): Promise<Refund> {
    const [refund] = await db.insert(refunds).values(data).returning();
    return refund;
  }

  async getRefund(id: string): Promise<Refund | undefined> {
    const [refund] = await db.select().from(refunds).where(eq(refunds.id, id));
    return refund;
  }

  async getPaymentRefunds(paymentTransactionId: string): Promise<Refund[]> {
    return await db.select().from(refunds)
      .where(eq(refunds.paymentTransactionId, paymentTransactionId))
      .orderBy(desc(refunds.createdAt));
  }

  async updateRefundStatus(id: string, status: string, stripeRefundId?: string): Promise<Refund> {
    const updates: any = { status };
    if (stripeRefundId) updates.stripeRefundId = stripeRefundId;
    const [updated] = await db.update(refunds)
      .set(updates)
      .where(eq(refunds.id, id))
      .returning();
    return updated;
  }

  // Soft delete portfolio file operations
  async softDeletePortfolioFile(id: string, userId: string): Promise<PortfolioFile | undefined> {
    const [file] = await db.select().from(portfolioFiles).where(eq(portfolioFiles.id, id));
    if (!file) return undefined;
    
    const portfolio = await this.getPortfolio(file.portfolioId);
    if (!portfolio || portfolio.userId !== userId) return undefined;
    
    const [updated] = await db.update(portfolioFiles)
      .set({ isDeleted: true, deletedAt: new Date(), deletedBy: userId })
      .where(eq(portfolioFiles.id, id))
      .returning();
    return updated;
  }

  async restorePortfolioFile(id: string, userId: string): Promise<PortfolioFile | undefined> {
    const [file] = await db.select().from(portfolioFiles).where(eq(portfolioFiles.id, id));
    if (!file) return undefined;
    
    const portfolio = await this.getPortfolio(file.portfolioId);
    if (!portfolio || portfolio.userId !== userId) return undefined;
    
    const [updated] = await db.update(portfolioFiles)
      .set({ isDeleted: false, deletedAt: null, deletedBy: null })
      .where(eq(portfolioFiles.id, id))
      .returning();
    return updated;
  }

  async getAllBans(): Promise<Ban[]> {
    return await db.select().from(bans).orderBy(desc(bans.createdAt));
  }

  async getAllPaymentTransactions(limit = 100, offset = 0): Promise<PaymentTransaction[]> {
    return await db.select().from(paymentTransactions)
      .orderBy(desc(paymentTransactions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getAllRefunds(limit = 100, offset = 0): Promise<Refund[]> {
    return await db.select().from(refunds)
      .orderBy(desc(refunds.createdAt))
      .limit(limit)
      .offset(offset);
  }
}

export const storage = new DatabaseStorage();

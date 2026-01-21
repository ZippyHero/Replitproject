# ArtConnect - Creative Industry Jobs & Learning Hub

## Overview
ArtConnect is a focused platform that helps artists find meaningful work opportunities and educates the public about creative careers. With the tagline "Find Jobs. Learn Skills. Build Your Creative Career," the platform serves three core audiences: **Artists** seeking vetted creative job opportunities and career development resources, **Employers** looking to hire skilled creative professionals, and the **General Public** wanting to understand and explore creative industry careers.

**Core Mission**: Simplify creative career development through two main pillars:
1. **Find Work** - Job board connecting artists with legitimate creative opportunities
2. **Learn** - Free educational content hub with career guides, industry insights, and professional development resources

The platform emphasizes human verification, quality over quantity, and combines practical job placement with educational content to help creatives build sustainable careers.

## User Preferences
- Preferred communication style: Simple, everyday language.
- **Code Word "Perform audit"**: When user types "Perform audit", run comprehensive site audit including: code quality checks, error/bug detection, navigation testing, user state verification, feature testing, performance review, security checks, and accessibility baseline. Provide detailed report with all findings and recommendations.
- **Simplified Navigation (November 2025)**: Top navigation streamlined to 5 core links: Learn, Opportunities, Gallery, Forum, About. Removed clutter from 10+ links to focus on core value propositions.
- **Route Structure**: 
  - `/learn` - Career exploration hub with 100+ creative roles across 10 fields, salary ranges, and industry insights
  - `/opportunities` - Unified page for jobs and commissions (all work opportunities in one place)
  - `/portfolio` - Gallery page for exploring artist portfolios, galleries, and discovering creative talent
  - `/forum` - Community forum for discussions (replaces /promotion)
  - `/about` - About page
- Landing page: Simplified hero page with clear CTAs for "Find Opportunities" and "Start Learning"
- Profile page: The demo user page showing "Welcome back, Client" is called the client profile page or profile page
- Logo navigation: ArtConnect logo always brings users to the landing page (main page)
- Landing page: Now the main entry point for all users, regardless of authentication status
- AI Assistant Widget: Must be present on ALL pages as a floating chat button
- Widget consistency: The AI Career Assistant should appear identically across all pages with the same floating button interface
- Top Navigation Widget: Streamlined navigation bar with 5 core links plus search, cart (for non-artists), messages, and user dropdown menu. Admin links (Admin Dashboard, Safety Demo) and employer/client links (My Postings) moved to user dropdown menu to reduce visual clutter.
- Development workflow: Always restart application when finishing requests and thoroughly check code/test functionality
- Code quality assurance: Run comprehensive error checks including LSP diagnostics, TypeScript compilation, and critical file validation before each restart
- Error handling: Proactively identify and resolve database connection issues, import errors, and compilation problems
- Profile page layout: Featured Artists section replaced with "Want to promote yourself?" section containing promotional tips and profile enhancement guidance
- Platform differentiation: Focus on human-verified artists, educational content, social impact projects, and community learning to distinguish from VGen and similar platforms
- Unique positioning: "Where Art Meets Purpose" - connecting verified human artists with social impact projects
- Color scheme: Emerald for learning, purple for teaching, rose for social impact, with gradient backgrounds for visual appeal
- Career development focus: Enhanced main page with career-building emphasis, skill development sections, and portfolio showcase features
- Interactive elements: All buttons, cards, and sections now have proper click handlers and navigation functionality
- Hero section: Text box positioned at top with cycling art gallery below, featuring 4 rotating artwork displays with manual controls
- Admin Profile System: Comprehensive admin dashboard with role-based access control, content moderation queue, user management, and site content editing capabilities
- Role-based navigation: Safety Demo and Admin links only visible to admin users, hidden from regular demo profiles
- Enhanced authentication: Separate Demo Login and Admin Login buttons for easy role switching during development
- Dedicated Sign-In Page: Professional sign-in page with role-based authentication options (Artist, Client, Employer, Admin) and ArtConnect branding
- Gallery Integration: User gallery functionality integrated into profile pages for seamless media management
- Three-tier Gallery System: Hub page for navigation, public gallery for community browsing, profile-integrated personal galleries
- Subscription System: 3-tiered artist subscription model (Free: 1 artwork, Intermediate: 5 artworks, Pro: 20 artworks) with real-time usage tracking on dashboard
- Upload Limit Enforcement: Backend validates subscription tier before allowing public artwork uploads or visibility changes from private to public
- Subscription Page: Professional pricing page at /subscription displaying all tiers, features, limits, and upgrade options
- Role-Based Job Access: Only employers can post jobs; only artists can apply to jobs. Frontend and backend enforce these restrictions with clear UI feedback. Non-artists (clients/employers) see a disabled "Artists Only" button on job listings to indicate they cannot apply - this is intentional role-based access control.
- Role-Based Commission Access: Only clients can post commission requests. Frontend hides the "Post Commission" tab for non-client users and displays an informational banner. Backend validates both session-based and OIDC authentication, returning 403 for non-client users.
- Commission Categories: Commission requests include category options (Digital Art & Illustration, Traditional Art & Painting, Photography, Video & Animation, Music & Audio, Game Art & Design, Other) to help artists find relevant opportunities.
- Commission Edit/Delete: Commission posters can edit or delete their own commission postings. Edit and Delete buttons appear only on commissions created by the logged-in user. Edit dialog includes full form with pre-populated data. Delete requires confirmation. Backend enforces ownership through clientId matching. Dynamic category filters show only categories with active commissions.
- My Commissions View: Clients have access to a dedicated "My Commissions" tab where they can view and manage all their posted commission requests in one place. The tab is only visible to clients, automatically shows Edit and Delete buttons on all commissions, and includes helpful empty states with quick access to post their first commission. After posting a new commission, users are automatically redirected to this tab to see their new posting.
- Job Categories: Job postings now include a required category field (Illustration, Logo Design, Character Design, Concept Art, 3D Modeling, Animation, Motion Graphics, Photography, Music, Video Editing, Web Design, Other) to help classify creative opportunities. Categories are displayed as purple badges on job listings.
- Dynamic Category Filters: Career Hub quick filters dynamically show only categories that have active job postings, including "other" category. Search functionality includes category matching with underscore-to-space conversion for natural language queries.
- Job Budget System: Job postings capture min and max budget values with flexible budget type (hourly or project-based). Budget information is prominently displayed in job listings and the edit form, helping artists understand compensation ranges before applying.
- Forum System: Community forum integrated with database for real-time discussions. Users can create posts in categories (General Discussion, Showcase Your Work, Tutorials & Tips, Job Opportunities, Photography, Music & Audio). Posts display author name, category badges, reply/view counts, and timestamps. Only posts created on the website are shown (no mock data). Full authentication required to create posts. Category post counts and last post timestamps are dynamically calculated from actual database posts and update in real-time. Active members count shows the number of unique users who have created forum posts. Forum statistics (Total Posts, Active Members, Categories) are all dynamically calculated from actual data.
- SEO Implementation: Dynamic SEO meta tags managed via react-helmet-async library. Each major page (Landing, Learn, Jobs, About) has unique title tags, meta descriptions, Open Graph tags, and Twitter Card tags optimized for search engines and social media sharing. Base meta tags in index.html emphasize the platform's "Jobs + Education" focus for better discoverability.
- Production Code Quality: All production console statements removed from codebase to ensure clean, professional code and improve performance.
- Background Music System: Admin portal includes a Music tab where admins can upload MP3 files for website background music. Uploaded files are stored in object storage and tracked in the site_settings database table. Music can be enabled/disabled from the admin dashboard. When enabled, a floating music button appears on the landing page allowing visitors to play/pause the background music.

## System Architecture

### Frontend Architecture
The frontend is built with **React 18** and **TypeScript**, using **Vite** for bundling and **Wouter** for routing. **shadcn/ui** provides a consistent design based on Radix UI primitives, styled with **Tailwind CSS**. **TanStack Query** manages server state and caching, while **React Hook Form** with **Zod** handles form validation.

### Backend Architecture
The backend is an **Express.js** server with **TypeScript**, implementing a **RESTful API**. It integrates **Replit Auth** (OpenID Connect) for authentication and uses **Express sessions** with PostgreSQL storage. **Multer** handles file uploads, and a custom storage layer abstracts database operations.

### Database Design
**PostgreSQL** with the Neon serverless driver is used, managed by **Drizzle ORM** for type-safe operations and migrations. The relational data model supports user management (with roles like artist, employer, client, admin), artist profiles, job postings, commission requests, messaging, and admin functionalities.

### Authentication & Authorization
Secure authentication is via **Replit OIDC** and **session-based** authentication using HTTP-only cookies. **Role-based access control** is implemented for user types, with **Passport.js** for OIDC and memoized configuration for performance.

### File Management & Object Storage
**Google Cloud Storage** via Replit Object Storage handles file storage. A comprehensive **ObjectUploader component** supports over 20 file types for portfolios, with secure access control and configurable upload limits (100MB per file, 10 files per upload).

## External Dependencies

### Core Framework Dependencies
- `@neondatabase/serverless`: PostgreSQL driver
- `drizzle-orm`, `drizzle-kit`: ORM for database
- `@tanstack/react-query`: Server state management
- `express`: Backend API server

### Authentication & Session Management
- `openid-client`, `passport`: OpenID Connect with Replit
- `express-session`, `connect-pg-simple`: PostgreSQL-backed session storage
- `memoizee`: Function memoization

### UI Component Libraries
- `@radix-ui/` components: Accessible UI primitives
- `tailwindcss`: Utility-first CSS framework
- `class-variance-authority`: Type-safe variant styling
- `lucide-react`: Icon library

### Form Handling & Validation
- `react-hook-form`: Form library
- `@hookform/resolvers`, `zod`: Schema validation
- `drizzle-zod`: Auto-generated Zod schemas

### Development & Build Tools
- `vite`: Fast build tool
- `tsx`: TypeScript execution
- `esbuild`: JavaScript bundler
- `@replit/vite-plugin` suite: Replit-specific enhancements

### Utility Libraries
- `date-fns`: Date manipulation
- `clsx`, `tailwind-merge`: Conditional CSS class management
- `multer`: File upload middleware
- `ws`: WebSocket support

### SEO & Meta Management
- `react-helmet-async`: Dynamic meta tag management for SEO optimization across all pages

## Secrets & Environment Variables (Audited December 2025)

### Required Secrets (All Configured)
- `DATABASE_URL` - PostgreSQL connection string
- `PGDATABASE`, `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD` - Database credentials
- `SESSION_SECRET` - Session cookie security
- `STRIPE_SECRET_KEY` - Backend payment processing
- `VITE_STRIPE_PUBLIC_KEY` - Frontend Stripe integration
- `OPENAI_API_KEY` - AI content moderation
- `ANTHROPIC_API_KEY` - AI content moderation (backup)
- `PRIVATE_OBJECT_DIR` - Private file storage path
- `PUBLIC_OBJECT_SEARCH_PATHS` - Public file storage paths
- `DEFAULT_OBJECT_STORAGE_BUCKET_ID` - Object storage bucket
- `REPLIT_DOMAINS`, `REPLIT_DEV_DOMAIN`, `REPL_ID` - Replit authentication

### Reserved for Future Use
- `PERPLEXITY_API_KEY` - Available for future AI search/research features (not currently used in codebase)
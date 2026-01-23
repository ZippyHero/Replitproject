# ArtConnect - Creative Industry Jobs & Learning Hub

## Overview
ArtConnect is a platform designed to empower artists by connecting them with vetted job opportunities and providing comprehensive educational resources for career development. It serves artists seeking work, employers hiring creative professionals, and the general public interested in creative careers. The platform's core mission is to simplify creative career development through a "Find Work" job board and a "Learn" educational content hub, emphasizing human verification, quality content, and community building to help creatives build sustainable careers. The platform aims to be "Where Art Meets Purpose" by connecting verified human artists with social impact projects, distinguishing itself from competitors through its focus on education, social impact, and a curated community.

## User Preferences
- Preferred communication style: Simple, everyday language.
- **Code Word "Perform audit"**: When user types "Perform audit", run comprehensive site audit including: code quality checks, error/bug detection, navigation testing, user state verification, feature testing, performance review, security checks, and accessibility baseline. Provide detailed report with all findings and recommendations.
- **Simplified Navigation**: Top navigation streamlined to 5 core links: Learn, Opportunities, Gallery, Forum, About.
- **Route Structure**: 
  - `/learn` - Career exploration hub
  - `/opportunities` - Unified page for jobs and commissions
  - `/portfolio` - Gallery page for exploring artist portfolios
  - `/forum` - Community forum for discussions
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
- Color scheme: Emerald for learning, purple for teaching, rose for social impact, with gradient backgrounds for visual appeal
- Career development focus: Enhanced main page with career-building emphasis, skill development sections, and portfolio showcase features
- Interactive elements: All buttons, cards, and sections now have proper click handlers and navigation functionality
- Hero section: Text box positioned at top with cycling art gallery below, featuring 4 rotating artwork displays with manual controls
- Admin Profile System: Comprehensive admin dashboard with role-based access control, content moderation queue, user management, and site content editing capabilities
- Role-based navigation: Safety Demo and Admin links only visible to admin users, hidden from regular demo profiles
- Enhanced authentication: Separate Demo Login and Admin Login buttons for easy role switching during development
- Dedicated Sign-In Page: Professional sign-In page with role-based authentication options (Artist, Client, Employer, Admin) and ArtConnect branding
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
- Email Notification System: Customizable email notifications powered by Resend API (3,000 emails/month free tier). Users can manage preferences at `/settings/notifications` with granular controls for: job alerts, message notifications, application updates, commission updates, forum replies, platform news, and marketing emails. Secure unsubscribe links use HMAC-signed tokens with 7-day expiry. Email triggers integrated into application status updates and forum comment creation. Database table `notification_preferences` stores user settings.
- Bulk Upload Feature: Enhanced MediaUploader component with drag-and-drop support, batch operations toolbar (apply category/visibility to all files), overall progress tracking, retry failed uploads functionality, and individual file status indicators. Artists can upload multiple files at once with visual feedback and batch metadata editing.
- Content Management: Admin dashboard includes a Content tab for managing site content. "Our Story" section can be edited directly or populated by uploading a Word document (.docx) which preserves formatting (bold, italics, etc.). Content displays on the About page with HTML formatting support.
- Slideshow PDF Feature: Admins can upload a PDF slideshow via Admin Dashboard > Content tab. When uploaded, a "More information" link appears on the About page that opens the PDF in a new browser tab. Supports upload, view, and delete functionality with object storage integration.

## System Architecture

### Frontend Architecture
The frontend uses **React 18** and **TypeScript**, with **Vite** for bundling and **Wouter** for routing. **shadcn/ui** provides a consistent design based on Radix UI and styled with **Tailwind CSS**. **TanStack Query** manages server state, and **React Hook Form** with **Zod** handles form validation.

### Backend Architecture
The backend is an **Express.js** server written in **TypeScript**, implementing a **RESTful API**. It uses **Replit Auth** (OpenID Connect) for authentication and **Express sessions** with PostgreSQL storage. **Multer** handles file uploads.

### Database Design
**PostgreSQL** with the Neon serverless driver is used, managed by **Drizzle ORM** for type-safe operations and migrations. The data model supports user management (with roles like artist, employer, client, admin), artist profiles, job postings, commission requests, messaging, and admin functionalities.

### Authentication & Authorization
Secure authentication uses **Replit OIDC** and **session-based** authentication with HTTP-only cookies. **Role-based access control** is implemented for user types, leveraging **Passport.js** for OIDC.

### File Management & Object Storage
**Google Cloud Storage** via Replit Object Storage handles file storage. An **ObjectUploader component** supports over 20 file types for portfolios, with secure access control and configurable upload limits.

## External Dependencies

### Core Framework Dependencies
- `@neondatabase/serverless`: PostgreSQL driver
- `drizzle-orm`, `drizzle-kit`: ORM for database
- `@tanstack/react-query`: Server state management
- `express`: Backend API server

### Authentication & Session Management
- `openid-client`, `passport`: OpenID Connect with Replit
- `express-session`, `connect-pg-simple`: PostgreSQL-backed session storage

### UI Component Libraries
- `@radix-ui/` components: Accessible UI primitives
- `tailwindcss`: Utility-first CSS framework
- `lucide-react`: Icon library

### Form Handling & Validation
- `react-hook-form`: Form library
- `@hookform/resolvers`, `zod`: Schema validation
- `drizzle-zod`: Auto-generated Zod schemas

### Development & Build Tools
- `vite`: Fast build tool
- `tsx`: TypeScript execution
- `@replit/vite-plugin` suite: Replit-specific enhancements

### Utility Libraries
- `date-fns`: Date manipulation
- `multer`: File upload middleware

### SEO & Meta Management
- `react-helmet-async`: Dynamic meta tag management

### Third-party Services
- `Resend API`: For email notifications.
- `Stripe`: For payment processing.
- `OpenAI`, `Anthropic`: For AI content moderation.
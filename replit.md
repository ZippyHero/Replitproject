# ArtConnect - Creative Industry Jobs & Learning Hub

## Overview
ArtConnect is a platform designed to connect artists with job opportunities and provide educational content about creative careers. Its core mission is to simplify creative career development by offering a job board for vetted opportunities and a free educational hub with career guides and industry insights. The platform targets artists seeking work, employers hiring creative professionals, and the general public interested in creative careers, emphasizing human verification, quality content, and social impact projects.

## User Preferences
- Preferred communication style: Simple, everyday language.
- **Code Word "Perform audit"**: When user types "Perform audit", run comprehensive site audit including: code quality checks, error/bug detection, navigation testing, user state verification, feature testing, performance review, security checks, and accessibility baseline. Provide detailed report with all findings and recommendations.
- Development workflow: Always restart application when finishing requests and thoroughly check code/test functionality
- Code quality assurance: Run comprehensive error checks including LSP diagnostics, TypeScript compilation, and critical file validation before each restart
- Error handling: Proactively identify and resolve database connection issues, import errors, and compilation problems
- AI Assistant Widget: Must be present on ALL pages as a floating chat button
- Widget consistency: The AI Career Assistant should appear identically across all pages with the same floating button interface
- Production Code Quality: All production console statements removed from codebase to ensure clean, professional code and improve performance.

## System Architecture

### Frontend Architecture
The frontend uses **React 18** and **TypeScript** with **Vite** for bundling. **Wouter** handles routing, and **shadcn/ui** (based on Radix UI) provides UI components, styled with **Tailwind CSS**. State management is handled by **TanStack Query**, and forms are managed with **React Hook Form** and **Zod** validation.

### Backend Architecture
The backend is an **Express.js** server written in **TypeScript**, providing a **RESTful API**. It uses **Replit Auth** (OpenID Connect) for authentication and **Express sessions** with PostgreSQL storage. **Multer** is used for file uploads, with a custom storage layer abstracting database operations.

### Database Design
**PostgreSQL** with the Neon serverless driver and **Drizzle ORM** is used for type-safe database interactions and migrations. The schema supports user roles (artist, employer, client, admin), profiles, job postings, commission requests, messaging, and administrative functions.

### Authentication & Authorization
Authentication uses **Replit OIDC** and **session-based** methods via HTTP-only cookies. **Role-based access control** is implemented for different user types, utilizing **Passport.js** for OIDC and memoized configuration.

### File Management & Object Storage
**Google Cloud Storage** (via Replit Object Storage) is used for file storage. An **ObjectUploader component** supports over 20 file types for portfolios, with secure access control and configurable upload limits (100MB per file, 10 files per upload).

### UI/UX Decisions
- **Simplified Navigation**: Top navigation includes "Learn", "Opportunities", "Gallery", "Forum", "About".
- **Landing Page**: Features a simplified hero section with clear CTAs and a cycling art gallery.
- **Color Scheme**: Emerald for learning, purple for teaching, rose for social impact, with gradient backgrounds.
- **Role-Based Access**: Navigation and features are dynamically adjusted based on user roles (e.g., admin links, employer posting, artist applications).
- **Three-tier Gallery System**: Hub page, public gallery, and personal galleries integrated into profiles.
- **Subscription System**: 3-tiered artist subscription model with usage tracking and enforcement of upload limits.
- **Legal Compliance Pages**: Dedicated pages for Terms of Service, Privacy Policy, DMCA, Community Guidelines, and Contact, with server-side enforced consent during signup.

### Feature Specifications
- **Career Hub**: `/learn` page with creative roles, salary ranges, and industry insights.
- **Opportunities**: `/opportunities` unifies jobs and commissions.
- **Forum**: Community forum for discussions with dynamic statistics.
- **Job/Commission Management**: Role-based posting, application, editing, and deletion for jobs and commissions, including category and budget systems.
- **SEO Implementation**: Dynamic meta tags using `react-helmet-async` for major pages.

## External Dependencies

### Core Framework & Data
- `@neondatabase/serverless`: PostgreSQL driver
- `drizzle-orm`, `drizzle-kit`: ORM and migration tools
- `@tanstack/react-query`: Server state management for React
- `express`: Backend web framework

### Authentication & Sessions
- `openid-client`, `passport`: OIDC integration
- `express-session`, `connect-pg-simple`: Session management with PostgreSQL storage
- `memoizee`: Function memoization utility

### UI & Styling
- `@radix-ui/` components: UI primitives
- `tailwindcss`: CSS framework
- `class-variance-authority`: Variant styling
- `lucide-react`: Icon library

### Forms & Validation
- `react-hook-form`: Form management
- `@hookform/resolvers`, `zod`: Schema validation
- `drizzle-zod`: Zod schema generation from Drizzle

### Development Tools
- `vite`: Frontend build tool
- `tsx`: TypeScript execution
- `esbuild`: JavaScript bundler
- `@replit/vite-plugin` suite: Replit-specific Vite plugins

### Utilities
- `date-fns`: Date manipulation
- `clsx`, `tailwind-merge`: CSS class utilities
- `multer`: File upload middleware
- `ws`: WebSocket library

### SEO
- `react-helmet-async`: Dynamic SEO meta tag management

## Recent Changes (Feb 7, 2026)
- **Security:** Demo-login and create-admin endpoints gated to development-only (not accessible in production)
- **Security:** Ban-check middleware added to enforce user bans on API routes, supporting both session and OIDC authentication
- **SEO:** Added Helmet meta tags to home, signup, and subscription pages
- **UI Consistency:** Added AI Assistant widget to signup and subscription pages
- **Audit Status:** Comprehensive audit completed; remaining items for future work: Stripe Connect marketplace model, DMCA backend workflow, GDPR data export, email sending infrastructure, CAPTCHA integration
- **Payment Security:** Server-side price validation on payment intents (prices looked up from DB, client amounts ignored), consistent cents handling across payment/refund flows, cumulative refund bounds checking, Stripe idempotency keys passed correctly
- **Refund Hardening:** Refund endpoint validates transaction status, checks cumulative refund total against remaining balance, converts dollars to cents consistently, requires Stripe configuration
- **Checkout Compliance:** Added marketplace intermediary disclosure ("Sold by Artist"), Terms of Service and Refund Policy links on checkout page
- **Payment Auth:** Payment intent endpoint requires authentication, records transactions in database with audit logging
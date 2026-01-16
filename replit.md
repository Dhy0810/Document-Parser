# 건강한 멸치 탈출 프로젝트

## Overview

A fitness application (건강한 멸치 탈출 프로젝트) designed for naturally lean individuals seeking personalized workout and meal plans for muscle gain. Users input their body metrics (height, weight, BMI, body fat percentage), experience level, and goals to receive customized roadmaps including calorie/macro calculations, workout routines, and meal templates. The application features Korean language support as the primary interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React useState for local form state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Charts**: Recharts for data visualization (weight projection, macro distribution, muscle radar)
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Pattern**: RESTful endpoints prefixed with `/api`
- **Build**: esbuild for production bundling with selective dependency bundling

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` contains database tables and Zod validation schemas
- **Current Storage**: In-memory storage implementation (`MemStorage` class) with interface ready for database migration
- **Session**: Prepared for connect-pg-simple session storage

### Design Patterns
- **4-step wizard flow**: Step-by-step progression through gender selection, body metrics, goal settings, and roadmap results
- **Client-side calculations**: Roadmap generation logic runs in browser (`client/src/lib/calculations.ts`)
- **Local persistence**: Form state saved to localStorage for session recovery
- **Shared types**: TypeScript types shared between client and server via `@shared/*` path alias
- **Exercise images**: Stock images mapped by exercise name with fallback to generic image (stored in `attached_assets/stock_images/`)

### Key Design Decisions
1. **Client-side roadmap generation**: All fitness calculations happen in the browser, reducing server load and enabling offline capability
2. **Form state persistence**: Uses localStorage to prevent data loss during page refreshes
3. **Korean-first UI**: Primary language is Korean with English labels for exercise names and parenthetical explanations for technical terms (BMI, RPE, 분할, etc.)
4. **Responsive design**: Mobile-first wizard layout
5. **Exercise visualization**: Stock images displayed next to each exercise showing proper form and posture

## External Dependencies

### UI Components
- Radix UI primitives (accordion, dialog, tabs, etc.)
- shadcn/ui component library
- Lucide React icons
- Recharts for data visualization

### Database & ORM
- Drizzle ORM with PostgreSQL driver
- drizzle-zod for schema validation
- connect-pg-simple for session management (prepared but not active)

### Build & Development
- Vite with React plugin
- esbuild for server bundling
- Replit-specific plugins (error overlay, cartographer, dev banner)

### Validation
- Zod for runtime type validation
- @hookform/resolvers for form validation integration
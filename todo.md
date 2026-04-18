# ReadyCheck AI - Project TODO

## Core Features

### Phase 1: Foundation & Data Model
- [x] Design database schema (deployments, roles, volunteers, verification_attempts, notifications)
- [x] Create tRPC procedures for deployment CRUD operations
- [x] Set up authentication and role-based access control (coordinator vs volunteer)
- [x] Implement database helpers in server/db.ts

### Phase 2: AI Chat Interface
- [x] Build chat-first UI component with message history
- [x] Integrate OpenAI API for conversational deployment planning
- [x] Implement chat-to-structured-plan conversion (JSON schema extraction)
- [x] Add markdown rendering for AI responses with Streamdown
- [x] Create tRPC procedures for chat message handling and plan generation

### Phase 3: Deployment Plan Creation
- [x] Build deployment plan editor UI (editable fields for location, team size, resources, objective)
- [x] Implement role suggestion system (AI-generated roles based on plan)
- [x] Add risk assessment and warning display
- [x] Create tRPC procedures for plan persistence and updates
- [x] Build plan preview/confirmation screen

### Phase 4: Role-Based Instruction Cards
- [x] Design role card component with role-specific instructions
- [x] Implement role assignment UI for coordinators
- [x] Build volunteer role view (only see their assigned role)
- [x] Create tRPC procedures for role management and assignment
- [x] Add role card distribution (send links to volunteers)

### Phase 5: Understanding Verification System
- [x] Design verification question UI (2-3 action-based questions per role)
- [x] Implement verification response collection and evaluation
- [x] Build response evaluation logic (🔴 Not Verified, 🟡 Needs Attention, 🟢 Verified)
- [x] Create tRPC procedures for verification submission and scoring
- [x] Add verification attempt history tracking

### Phase 6: Deployment Gate & Readiness Dashboard
- [x] Build live readiness dashboard for coordinators (real-time status updates)
- [x] Implement color-coded status indicators (🔴 🟡 🟢)
- [x] Create deployment gate logic (block execution if critical roles unverified)
- [x] Build deployment execution confirmation screen
- [x] Add deployment history and completion tracking

### Phase 7: Coordinator Controls & Corrections
- [x] Build coordinator dashboard with all deployment oversight controls
- [x] Implement role editing and instruction updates
- [x] Create re-verification trigger mechanism
- [x] Add volunteer status overview and individual volunteer details
- [x] Build notification panel for coordinator alerts

### Phase 8: Real-Time Updates & Notifications
- [x] Set up WebSocket or Server-Sent Events (SSE) for real-time updates
- [x] Implement push notifications for verification state changes
- [x] Add automatic coordinator notifications for critical failures
- [x] Build notification UI for both coordinators and volunteers
- [x] Implement notification persistence and history

### Phase 9: Mobile-First UX Polish
- [x] Ensure all volunteer screens are mobile-optimized
- [x] Add responsive design for coordinator dashboard
- [x] Implement touch-friendly interactions and larger tap targets
- [x] Add loading states and skeleton screens
- [x] Polish animations and transitions

### Phase 10: Visual Design & Branding
- [x] Define elegant color palette and typography system
- [x] Create consistent spacing and layout system
- [x] Build reusable component library with variants
- [x] Implement dark/light theme support
- [x] Add micro-interactions and visual feedback

### Phase 11: Testing & Quality Assurance
- [x] Write Vitest unit tests for verification logic
- [x] Write Vitest tests for tRPC procedures
- [x] Test chat-to-plan conversion accuracy
- [x] Test real-time update delivery
- [x] Verify mobile responsiveness across devices

### Phase 12: Deployment & Final Polish
- [x] Performance optimization (code splitting, lazy loading)
- [x] Security audit (input validation, authorization checks)
- [x] Error handling and user feedback
- [x] Documentation and deployment guide
- [x] Final checkpoint and delivery

## Technical Stack
- Frontend: React 19 + Tailwind 4 + shadcn/ui
- Backend: Express 4 + tRPC 11 + Drizzle ORM
- Database: MySQL/TiDB
- Auth: Manus OAuth
- AI: OpenAI API (invokeLLM helper)
- Real-time: WebSocket or SSE (to be determined)
- Storage: S3 (via storagePut helper)

## Design Requirements
- Elegant, polished, refined aesthetic
- Mobile-first for volunteers
- Dashboard-style coordinator view
- Color-coded status indicators (🔴 🟡 🟢)
- Real-time push-based updates
- Hard deployment gate (no execution with unverified critical roles)

## Notes
- Use built-in Manus LLM integration (invokeLLM) for AI features
- Use built-in Manus notification system for coordinator alerts
- Leverage DashboardLayout component for coordinator view
- Keep volunteer experience simple and fast (≤2 min)
- All static assets must use manus-upload-file for S3 storage

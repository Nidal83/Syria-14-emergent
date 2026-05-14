# SYRIA14 — Product Requirements Document

## Original Problem Statement
Build a modern full-stack real estate platform "SYRIA14" — premium, scalable, bilingual (AR/EN with RTL), supporting 3 roles: regular user, real estate office, admin. Includes property listings with advanced filters, office dashboards, admin approval workflow, file uploads (Supabase Storage), Emergent Google Auth.

## Stack
- Frontend: React (CRA) + TailwindCSS + shadcn/ui + framer-motion + react-router + sonner
- Backend: FastAPI + MongoDB
- Auth: Emergent Managed Google Auth
- Storage: Supabase Storage (user-provided keys, bucket `syria14-uploads`)

## User Personas
1. **Buyer/Renter (user)**: Browses properties, saves favorites, contacts offices
2. **Real Estate Office**: Submits docs for approval, manages listings, receives inquiries
3. **Admin**: Approves offices, manages users, monitors platform

## What's Implemented (Feb 2026)
- Home with luxury hero (gold/charcoal), advanced search, featured + recent carousels, stats, categories grid, CTA
- AR (RTL default) / EN bilingual with switcher + dark/light mode toggle
- Properties listing with filters sidebar (purpose, type, governorate, price, bedrooms, sort)
- Property detail page (image gallery, full info, office card, inquiry form, share, WhatsApp)
- Offices list + Office profile page
- Login (Emergent Google) + Auth callback
- Office registration with logo + license document uploads (Supabase)
- Office dashboard: centered office name with online status, stats, property table, inquiries panel, add/edit/delete property form with multi-image upload
- Admin dashboard: tabs for pending offices, all offices, users; approve/reject/suspend/ban actions
- Backend APIs: auth/session, auth/me, auth/logout, /properties (CRUD + filters), /offices (register + list + get + me), /favorites, /inquiries, /notifications, /admin/* endpoints
- MongoDB collections: users, user_sessions, offices, properties, favorites, inquiries, notifications

## Prioritized Backlog
- P0: End-to-end testing of office registration → admin approval → property publishing flow
- P1: Realtime notifications dropdown in navbar
- P1: Property analytics charts in office dashboard
- P2: Featured listings paid promotion
- P2: AI property recommendations
- P2: Chat system between users and offices
- P2: Subscription/payment for premium offices

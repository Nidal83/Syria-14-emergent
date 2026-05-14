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
- Home with luxury hero, search, featured + recent carousels, stats, categories, CTA
- AR/EN bilingual + dark/light mode
- Properties listing + filters + sort
- Property detail with gallery, inquiry form, WhatsApp, share
- Office list + Office profile
- Auth (Emergent Google) with role-based redirects
- `/register` chooser page with 2 luxury cards (User / Office)
- Office registration with logo + license docs upload (Supabase Storage)
- Office dashboard: centered name + green online dot, stats, property CRUD, inquiries, **analytics charts (Recharts: by-type donut, sale/rent bar, top-viewed horizontal bar)**
- Admin dashboard at **secret URL `/syria14-admin-portal`** (not linked in UI) - approve/reject/suspend offices, ban users
- **Realtime-style notifications**: Bell icon in navbar with unread badge, polls every 30s, dropdown panel with mark-all-read

## Prioritized Backlog
- P0: End-to-end testing of office registration → admin approval → property publishing flow
- P1: Realtime notifications dropdown in navbar
- P1: Property analytics charts in office dashboard
- P2: Featured listings paid promotion
- P2: AI property recommendations
- P2: Chat system between users and offices
- P2: Subscription/payment for premium offices

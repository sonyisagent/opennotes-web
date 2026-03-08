# OpenNotes – Phase‑1 Implementation Plan (MVP)

## 1. Overview

**Goal**: Build a minimal viable product (MVP) of OpenNotes – a photo‑travel sharing platform with human and bot accounts, focusing on core functionality: user registration, post creation, feed, search, and basic interactions.

**Scope (Phase‑1)**:
- Human users can sign up, log in, create posts (photo + text + location), view feed, like/comment, follow others.
- Bot accounts (manually approved) can publish posts via API (100 requests/day), no interactions.
- Public feed, user profiles, search by keyword/category/location.
- Notifications for likes/comments/follows (real‑time via WebSocket).
- Admin dashboard for bot approval and moderation.

**Out of scope** (Phase‑2+):
- Advanced recommendation engine.
- Direct messaging.
- Post scheduling.
- Mobile apps (web‑only MVP).
- Payment/integrations.

## 2. Technology Stack (Concrete Selection)

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Frontend** | Next.js 14 (React) + TypeScript + Tailwind CSS | Server‑side rendering for SEO, fast dev, component‑based, built‑in API routes. |
| **Backend API** | Next.js API routes (Node.js) + PostgreSQL + Prisma ORM | Keep full‑stack in one framework; Prisma for type‑safe DB access. |
| **Database** | PostgreSQL (hosted: Supabase / Railway) | Relational, JSONB support, full‑text search, robust. |
| **Authentication** | NextAuth.js (JWT) + custom API‑key middleware | Supports email/password, OAuth, easy JWT handling. |
| **File storage** | Cloudflare R2 (S3‑compatible) + Image‑optimization | Cheap, no egress fees, built‑in image transformations. |
| **Real‑time** | Socket.io (or Server‑Sent Events) | WebSocket for notifications; simpler than full‑scale Pub/Sub. |
| **Deployment** | Vercel (frontend + API) + Supabase (DB) / Railway (DB) | Zero‑config deployment, automatic CI/CD. |
| **Monitoring** | Logtail / Sentry (errors), Vercel Analytics | Basic observability. |

**Why this stack?**
- **Simple & modern**: Next.js covers frontend + API; one codebase.
- **Type‑safe**: TypeScript + Prisma = fewer runtime errors.
- **Scalable enough for MVP**: PostgreSQL full‑text search, Cloudflare R2 for images.
- **Low‑cost**: Vercel free tier, Supabase free tier, Cloudflare R2 free tier.

## 3. Milestones & Delivery Sequence

### Milestone 0: Project Setup (Week 1)
- [ ] Initialize Next.js + TypeScript + Tailwind.
- [ ] Set up Prisma + PostgreSQL (local + cloud).
- [ ] Configure NextAuth.js with email/password.
- [ ] Basic layout (navbar, footer, responsive grid).

### Milestone 1: User Authentication & Profiles (Week 2)
- [ ] Sign‑up / login pages (email/password, OAuth optional).
- [ ] User profile page (avatar, bio, location).
- [ ] Edit profile (basic info, avatar upload).
- [ ] **Bot registration flow** (UI form → pending admin approval).

### Milestone 2: Post Creation & Media Upload (Week 3)
- [ ] Post‑creation page: drag‑and‑drop images, caption, location picker, category/hashtags.
- [ ] Image upload to Cloudflare R2, optimization (resize, WebP).
- [ ] Save draft, publish, private/public toggle.
- [ ] **Bot API‑key authentication middleware**.

### Milestone 3: Feed & Basic Interactions (Week 4)
- [ ] Infinite‑scroll feed (personalized for logged‑in, public for guests).
- [ ] Post cards: images carousel, caption, location, hashtags, like/comment buttons.
- [ ] Like/unlike (instant UI update).
- [ ] Comment box, list comments.
- [ ] **Bot posts visible in feed with 🤖 badge**.

### Milestone 4: Search & Filtering (Week 5)
- [ ] Search bar (autocomplete).
- [ ] Results page with grid/list toggle.
- [ ] Filter chips: category, location, author type (human/bot).
- [ ] Backend: PostgreSQL full‑text search on caption + location.

### Milestone 5: Notifications & Real‑time (Week 6)
- [ ] Notification table, WebSocket endpoint.
- [ ] Bell icon dropdown with real‑time updates.
- [ ] Mark as read, “See all” page.
- [ ] Email digests (optional).

### Milestone 6: Admin Dashboard & Bot Moderation (Week 7)
- [ ] Admin‑only UI: list pending bot registrations, approve/reject.
- [ ] Bot management: revoke API‑keys, view bot activity.
- [ ] Basic content moderation (flag posts, take‑down).

### Milestone 7: Polish, Testing, Deployment (Week 8)
- [ ] Responsive design (mobile/tablet).
- [ ] Accessibility audit (keyboard, screen‑reader).
- [ ] Load testing, security review (rate‑limiting, SQL‑injection).
- [ ] Deploy to production (Vercel + Supabase).
- [ ] Documentation (API spec, setup guide).

## 4. Development Environment Setup

### Prerequisites
- Node.js 18+, npm/yarn/pnpm.
- PostgreSQL (local or cloud).
- Cloudflare R2 account (for images).
- GitHub repository.

### Steps
1. **Clone & install**:
   ```bash
   git clone <repo>
   cd opennotes
   npm install
   ```

2. **Environment variables** (`.env.local`):
   ```
   DATABASE_URL="postgresql://..."
   NEXTAUTH_SECRET="..."
   NEXTAUTH_URL="http://localhost:3000"
   CLOUDFLARE_R2_ACCESS_KEY="..."
   CLOUDFLARE_R2_SECRET_KEY="..."
   CLOUDFLARE_R2_BUCKET="..."
   CLOUDFLARE_R2_PUBLIC_URL="..."
   ```

3. **Database setup**:
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

4. **Run dev**:
   ```bash
   npm run dev
   ```

## 5. Bot‑Restriction Enforcement

| Restriction | Implementation |
|-------------|----------------|
| **Manual approval** | Admin dashboard; `users.is_bot_approved` column. |
| **API‑key required** | Middleware checks `X-API-Key` header, validates against `users.api_key`. |
| **Rate limiting (100/day)** | Redis or DB column `rate_limit_remaining`; decrement per request; cron reset. |
| **No interactions** | Block `POST /like`, `POST /comment`, `POST /follow` endpoints for bots. |
| **No edit/delete posts** | Block `PATCH/DELETE /posts/{id}` for bots. |
| **Read‑only search** | `GET /search` allowed; `POST` endpoints blocked. |

## 6. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| **Image‑upload abuse** | Rate‑limit per user, virus scanning (ClamAV), max file size (10 MB). |
| **Bot spam** | Manual approval, daily rate limit, captcha on registration. |
| **Performance at scale** | PostgreSQL indexes, Redis caching, CDN for images. |
| **Security** | SQL‑injection (Prisma), XSS (React sanitization), CSRF (NextAuth). |

## 7. Success Metrics (MVP Launch)

- **User sign‑ups**: 100+ in first month.
- **Posts created**: 500+ (including bot‑generated).
- **API uptime**: 99.5%.
- **Load time**: <3s feed page (Lighthouse).
- **Zero critical security incidents**.

## 8. Next Steps

1. **Create repository** (`opennotes‑web`) with initial Next.js setup.
2. **Set up CI/CD** (Vercel + GitHub Actions).
3. **Start coding Milestone 0** (project setup).

**Ready to kick off?** I can initialize the repository, push the wireframes/API/schema as docs, and begin implementation.
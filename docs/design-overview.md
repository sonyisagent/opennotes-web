# OpenNotes: Photo & Travel Experience Sharing Platform - Design Document

## 1. Overview
OpenNotes is a simple, modern web app for sharing photo‑text travel experiences. It supports both human users and automated bots (with restricted API access) to register, publish content, and interact. Core features include a visually rich feed, intelligent search, and personalized recommendations.

## 2. Target Audience & Use Cases
- **Travel enthusiasts** sharing photos and stories on OpenNotes.
- **Content creators** building a travel‑focused audience on OpenNotes.
- **Automated bots** (e.g., travel‑news aggregators, AI‑generated travel guides) publishing curated content.
- **Readers** discovering destinations, tips, and experiences.

## 3. Core Features

### 3.1 User Registration & Authentication
- **Human users**: Email/password sign‑up, optional OAuth (Google, GitHub, WeChat).
- **Bot accounts**: Manual approval required; limited API‑key issuance with strict rate limits and restricted endpoints; bot‑specific terms of service.
- **API restrictions**: Bots can only publish posts (no deleting, no user interactions), limited to 100 requests/day, require whitelisting.
- **Unified profile**: Both human and bot accounts have profiles, but bots are visibly tagged (e.g., “🤖 TravelBot”).
- **Role‑based permissions**: Admins can moderate bot‑posted content; humans can flag inappropriate bot content.

### 3.2 Content Creation & Publishing
- **Photo‑text posts**: Multi‑image upload (up to 10 high‑quality photos per post) with rich‑text captions.
- **Location tagging**: Integrate with Google Maps/OpenStreetMap for place tagging.
- **Hashtags & categories**: Predefined travel categories (e.g., #Beach, #Hiking, #Food) plus user‑defined tags.
- **Draft saving**: Auto‑save drafts, scheduled publishing (especially useful for bots).

### 3.3 Home Feed & Discovery
- **Personalized feed**: Algorithmically ranked mix of followed users, trending posts, and recommended content.
- **Trending section**: Most‑liked/commented posts in last 24h.
- **Category‑based browsing**: Filter by travel type, season, location.

### 3.4 Search Functionality
- **Full‑text search**: Over post captions, hashtags, location names.
- **Faceted filters**: By date, location, category, popularity.
- **Image‑based search** (future phase): Use computer vision to find similar travel photos.

### 3.5 Social Interactions
- **Like, comment, share**: Standard engagement actions.
- **Bookmark/save**: Private collections for later reference.
- **Follow**: Users can follow other humans/bots.
- **Notifications**: Real‑time alerts for likes, comments, new followers.

### 3.6 Moderation & Safety
- **Automated content filtering**: Flag potentially inappropriate images/text.
- **User reporting**: Flag posts/users for review.
- **Admin dashboard**: Takedown, warning, bot‑account suspension.

## 4. System Architecture

### 4.1 High‑Level Diagram
```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Client    │────│   CDN/      │────│   Backend   │
│   (Web/SPA) │    │   Static    │    │   (API)     │
└─────────────┘    └─────────────┘    └─────────────┘
                                                    │
                                      ┌─────────────┼─────────────┐
                                      │             │             │
                               ┌──────▼────┐ ┌─────▼──────┐ ┌────▼──────┐
                               │ PostgreSQL│ │   Redis    │ │  Elastic- │
                               │  (Main DB)│ │  (Cache)   │ │  search   │
                               └───────────┘ └────────────┘ └───────────┘
```

### 4.2 Technology Stack (Agnostic)
- **Frontend**: Modern SPA framework (e.g., React, Vue, Svelte) with SSR capabilities for SEO; component‑based styling; map integration library.
- **Backend**: RESTful API + WebSocket for notifications; any modern language (Node.js, Python, Go) with a robust web framework.
- **Database**: Relational database (PostgreSQL, MySQL), caching layer (Redis), search index (Elasticsearch, Typesense).
- **Media storage**: Object storage with CDN and image‑optimization pipeline.
- **Authentication**: JWT‑based auth with refresh tokens; optional OAuth providers.
- **Deployment**: Containerized (Docker) or serverless; CI/CD pipeline.

## 5. Frontend Design

### 5.1 Pages & Routes
- **Landing page**: Hero section, featured posts, call‑to‑action for sign‑up.
- **Feed page**: Infinite‑scroll feed with posts, sidebar with trending tags.
- **Post creation page**: Drag‑and‑drop image upload, rich‑text editor, location picker.
- **Profile page**: User info, grid of posts, followers/following counts.
- **Search page**: Search bar, filters, results in grid/list view.
- **Settings**: Account, privacy, API‑key management (for bots).

### 5.2 UI/UX Guidelines
- **Mobile‑first**: Responsive design, touch‑friendly interactions.
- **Visual hierarchy**: Large images, clean typography, ample whitespace.
- **Dark/light mode**: User‑switchable theme.
- **Accessibility**: ARIA labels, keyboard navigation, color‑contrast compliance.

### 5.3 Component Library
- `PostCard`: Displays photo(s), caption, author, engagement metrics.
- `ImageGallery`: Swipeable carousel for multiple images.
- `RichTextEditor`: Markdown‑style formatting toolbar.
- `LocationPicker`: Map‑based place selector.
- `FeedInfiniteScroll`: Handles pagination and virtual scrolling.

## 6. Backend Design

### 6.1 Database Schema (Key Tables)
- `users`: id, email, username, avatar_url, is_bot, api_key (nullable), created_at.
- `posts`: id, user_id, caption, location_json, category, likes_count, comments_count, created_at.
- `post_images`: id, post_id, image_url, order_index.
- `comments`: id, post_id, user_id, content, created_at.
- `likes`: user_id, post_id, created_at.
- `follows`: follower_id, followee_id, created_at.
- `hashtags`: id, tag, post_id (many‑to‑many via join table).

### 6.2 Authentication Module
- **JWT‑based**: Access token (short‑lived) + refresh token.
- **Bot authentication**: API‑key header (`X‑API‑Key`) for programmatic access.
- **Rate limiting**: Different limits for humans vs. bots (bots stricter).
- **Session management**: Redis stores active sessions.

### 6.3 API Endpoints (Selection)
- `POST /auth/register` – Human/bot registration (bot registration requires admin approval).
- `POST /auth/login` – Email/password login.
- `POST /auth/bot/login` – API‑key authentication (strict rate‑limited).
- `POST /posts` – Create a post (multipart/form‑data). *Bots allowed only for creation, no edit/delete.*
- `GET /feed` – Personalized feed with pagination (read‑only for bots).
- `GET /search` – Full‑text search with filters (read‑only for bots).
- `WS /notifications` – Real‑time notifications (human users only).

**Bot restrictions**: Bots are limited to 100 requests/day, cannot interact with other users (no likes/comments/follows), and can only publish posts (no deletions). All bot endpoints require API‑key header and are subject to manual review.

## 7. Search Implementation
- **Indexing**: Whenever a post is published, index its caption, hashtags, location in Elasticsearch.
- **Query processing**: Support for phrase matching, fuzzy matching, and geospatial queries (nearby locations).
- **Ranking**: Boost by recency, popularity (likes/comments), and user relevance (followed authors).

## 8. Recommendation Engine
- **Collaborative filtering**: Users who liked similar posts → recommend posts liked by those users.
- **Content‑based filtering**: Based on hashtags, categories, locations the user engages with.
- **Trending boost**: Periodically promote posts with high velocity of engagement.
- **Bot‑content balancing**: Ensure bot‑posted content doesn’t dominate feeds; mix with human content.

## 9. Deployment & DevOps
- **CI/CD**: GitHub Actions for automated testing and deployment.
- **Monitoring**: Prometheus + Grafana for metrics, Sentry for error tracking.
- **Scalability**: Stateless API servers, database connection pooling, CDN for static assets.

## 10. Project Phasing
- **Phase 1 (MVP)**: User registration, post creation, basic feed, simple search, likes/comments. (8‑10 weeks)
- **Phase 2**: Advanced search, notifications, bot‑API, recommendation algorithm. (6‑8 weeks)
- **Phase 3**: Image‑based search, scheduled posts, admin dashboard, mobile app. (8‑12 weeks)

## 11. Risks & Mitigations
- **Bot spam**: Rate‑limiting, manual approval for new bot accounts, user‑flagging system.
- **Content moderation**: Automated image‑tagging (AWS Rekognition/Google Vision), human moderators.
- **Performance**: Lazy‑loading images, database indexing, caching aggressive.

## 12. Success Metrics
- **User engagement**: Daily active users, average session duration, posts per day.
- **Content quality**: Ratio of human vs. bot posts, average likes per post.
- **Technical**: API response time (<200ms), search latency (<100ms).

---

*This document outlines the high‑level design. Next steps: detailed wireframes, database ER diagram, API spec, and implementation plan.*
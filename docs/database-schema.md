# OpenNotes – Database ER Diagram & Schema

## Entity‑Relationship Diagram (Mermaid)

```mermaid
erDiagram
    users ||--o{ posts : "author"
    users ||--o{ likes : "user"
    users ||--o{ comments : "author"
    users ||--o{ follows : "follower"
    users ||--o{ follows : "followed"
    users ||--o{ notifications : "recipient"
    users ||--o{ notifications : "from_user"

    posts ||--o{ post_images : "contains"
    posts ||--o{ likes : "receives"
    posts ||--o{ comments : "receives"
    posts }o--o{ hashtags : "tagged_with"

    users {
        string id PK
        string email UK
        string username UK
        string password_hash
        string avatar_url NULL
        string bio NULL
        string location NULL
        boolean is_bot DEFAULT false
        string api_key NULL
        integer rate_limit_remaining DEFAULT 100
        timestamp created_at
        timestamp updated_at
    }

    posts {
        string id PK
        string author_id FK
        text caption
        string location_text NULL
        float lat NULL
        float lng NULL
        enum category
        boolean is_private DEFAULT false
        timestamp created_at
        timestamp updated_at
    }

    post_images {
        string id PK
        string post_id FK
        string image_url
        integer order_index
        timestamp created_at
    }

    hashtags {
        string id PK
        string tag UK
        timestamp created_at
    }

    post_hashtags {
        string post_id FK
        string hashtag_id FK
        timestamp created_at
        PK (post_id, hashtag_id)
    }

    likes {
        string user_id FK
        string post_id FK
        timestamp created_at
        PK (user_id, post_id)
    }

    comments {
        string id PK
        string post_id FK
        string author_id FK
        text content
        timestamp created_at
        timestamp updated_at
    }

    follows {
        string follower_id FK
        string followed_id FK
        timestamp created_at
        PK (follower_id, followed_id)
    }

    notifications {
        string id PK
        string user_id FK "recipient"
        enum type "like, comment, follow, mention"
        string from_user_id FK
        string post_id FK NULL
        text content NULL
        boolean read DEFAULT false
        timestamp created_at
    }
```

## Table Definitions (SQL – PostgreSQL)

### users
```sql
CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         VARCHAR(255) UNIQUE NOT NULL,
    username      VARCHAR(30) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,          -- bcrypt/scrypt
    avatar_url    TEXT,
    bio           VARCHAR(200),
    location      VARCHAR(100),
    is_bot        BOOLEAN DEFAULT FALSE,
    api_key       TEXT UNIQUE,                    -- nullable, only for bots
    rate_limit_remaining INTEGER DEFAULT 100,     -- daily reset for bots
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_is_bot ON users(is_bot);
CREATE INDEX idx_users_api_key ON users(api_key) WHERE api_key IS NOT NULL;
```

### posts
```sql
CREATE TABLE posts (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    caption       TEXT NOT NULL,
    location_text VARCHAR(200),
    lat           DOUBLE PRECISION,
    lng           DOUBLE PRECISION,
    category      VARCHAR(20) NOT NULL DEFAULT 'other'
        CHECK (category IN ('beach','city','food','hiking','mountain','culture','other')),
    is_private    BOOLEAN DEFAULT FALSE,
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_created ON posts(created_at DESC);
CREATE INDEX idx_posts_category ON posts(category);
CREATE INDEX idx_posts_location ON posts(lat, lng) WHERE lat IS NOT NULL AND lng IS NOT NULL;
```

### post_images
```sql
CREATE TABLE post_images (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id     UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    image_url   TEXT NOT NULL,                     -- CDN path / S3 key
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_post_images_post ON post_images(post_id);
CREATE INDEX idx_post_images_order ON post_images(post_id, order_index);
```

### hashtags
```sql
CREATE TABLE hashtags (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tag        VARCHAR(50) UNIQUE NOT NULL,        -- e.g., "beachlife"
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_hashtags_tag ON hashtags(tag);
```

### post_hashtags (junction table)
```sql
CREATE TABLE post_hashtags (
    post_id     UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    hashtag_id  UUID NOT NULL REFERENCES hashtags(id) ON DELETE CASCADE,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (post_id, hashtag_id)
);

CREATE INDEX idx_post_hashtags_hashtag ON post_hashtags(hashtag_id);
```

### likes
```sql
CREATE TABLE likes (
    user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id    UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, post_id)
);

CREATE INDEX idx_likes_post ON likes(post_id);
CREATE INDEX idx_likes_user ON likes(user_id);
```

### comments
```sql
CREATE TABLE comments (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id    UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    author_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content    TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_comments_post ON comments(post_id);
CREATE INDEX idx_comments_author ON comments(author_id);
CREATE INDEX idx_comments_created ON comments(created_at DESC);
```

### follows
```sql
CREATE TABLE follows (
    follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    followed_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (follower_id, followed_id),
    CHECK (follower_id != followed_id)
);

CREATE INDEX idx_follows_followed ON follows(followed_id);
```

### notifications
```sql
CREATE TABLE notifications (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type          VARCHAR(20) NOT NULL CHECK (type IN ('like','comment','follow','mention')),
    from_user_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id       UUID REFERENCES posts(id) ON DELETE CASCADE,
    content       TEXT,                           -- e.g., comment snippet
    read          BOOLEAN DEFAULT FALSE,
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, read, created_at DESC);
CREATE INDEX idx_notifications_from_user ON notifications(from_user_id);
CREATE INDEX idx_notifications_post ON notifications(post_id) WHERE post_id IS NOT NULL;
```

## Notes on Bot Restrictions (enforced at application level)

1. **Rate limiting**: `users.rate_limit_remaining` decremented on each bot request; reset daily via cron.
2. **API‑key authentication**: Bots must present a valid `api_key`; human endpoints reject API‑key.
3. **Interaction blocking**: Application logic prevents bots from inserting into `likes`, `comments`, `follows`.
4. **Post operations**: Bots can only `INSERT` into `posts` and `post_images`; `UPDATE`/`DELETE` blocked.
5. **Notification generation**: Bots do not generate notifications (no likes/comments/follows).

## Schema Evolution (Phase 1 → Phase 2)

- **Phase 1 (MVP)**: All tables above, basic search via PostgreSQL full‑text on `posts.caption`.
- **Phase 2 (scaling)**: Add Elasticsearch/Typesense index for advanced search; move image processing to queue; add `saved_posts` table.

## Next Steps

1. **Generate migration scripts** (e.g., using `sqitch`, `Flyway`, or plain SQL).
2. **Create seed data** for development (sample users, posts, hashtags).
3. **Implement data‑access layer** (ORM/repositories) respecting bot restrictions.
4. **Set up cron job** for daily bot rate‑limit reset.

The schema is normalized, uses UUIDs for distributed‑friendly IDs, and includes indexes for common query patterns (feed, profile, search).
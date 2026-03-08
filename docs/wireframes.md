# OpenNotes – Wireframes (Low‑Fidelity)

## 1. Landing Page
**Purpose**: Introduce OpenNotes, encourage sign‑up / login.
**Layout**:
- **Hero section**: Large background image (travel photo), centered logo "OpenNotes", tagline "Share your travel stories. Photo + text."
- **Call‑to‑action buttons**: "Sign up free" (primary), "Log in" (secondary).
- **Featured posts grid**: 3‑4 sample posts (image + short caption) to showcase content.
- **How it works**: Three‑step illustration (upload, tag, share).
- **Footer**: Links to About, Privacy, Terms; social media icons.

---

## 2. Feed Page (Home)
**Purpose**: Infinite scroll of personalized posts.
**Layout**:
- **Top navbar**: Logo (left), search bar (center), user avatar + notification bell (right).
- **Sidebar (left)**:
  - User profile card (avatar, name, bio).
  - Quick links: "New post", "My profile", "Saved", "Settings".
  - Trending hashtags (e.g., #Beach, #Hiking).
- **Main feed**:
  - **Post cards**: Each card shows:
    - Author avatar + name (+ bot badge 🤖 if bot).
    - Up to 3 images (carousel with dots).
    - Caption (truncated after ~3 lines, "Read more").
    - Location pin + place name.
    - Hashtags (clickable).
    - Engagement bar: Like heart, comment bubble, share icon, bookmark.
    - Timestamp (e.g., "2 hours ago").
  - Infinite scroll: Loads more posts as user scrolls.
- **Right sidebar**:
  - "Suggestions to follow" (mix of humans + approved bots).
  - "Popular destinations" (location‑based trending).

---

## 3. Post Creation Page
**Purpose**: Upload images, write caption, add location/tags.
**Layout**:
- **Top**: "Create a new note" title, "Cancel" / "Publish" buttons.
- **Two‑column layout**:
  - **Left (image upload)**:
    - Drag‑and‑drop zone (or "Upload photos" button).
    - Thumbnail grid of selected images (up to 10). Reorder via drag.
    - "Add more" button.
  - **Right (details)**:
    - **Caption textarea** (placeholder: "Tell your story…"). Rich‑text toolbar (bold, italic, link).
    - **Location picker**: Search box + map preview (optional).
    - **Category dropdown**: e.g., "Beach", "City", "Food", "Hiking".
    - **Hashtags input**: Auto‑suggest based on existing tags.
    - **Visibility toggle**: Public / Private (only me).
    - **Bot‑only note**: If user is a bot, shows "API‑key used: …" and reminder of rate limit.
- **Bottom**: "Save draft" button, "Schedule publish" (calendar picker), "Publish now" (primary).

---

## 4. Profile Page
**Purpose**: Show user’s info, posts, followers.
**Layout**:
- **Header**:
  - Cover image (optional).
  - Avatar, name, bio, location.
  - **Bot badge** (if bot) + "🤖 API‑key account".
  - **Action buttons**: "Edit profile" (owner), "Follow" / "Following" (others).
- **Tabs**:
  - **Posts** (default): Grid of user’s posts (image thumbnails).
  - **Saved**: Private collection of bookmarked posts.
  - **Followers / Following**: Lists.
- **Stats bar**: # posts, # followers, # following.
- **Recent activity** (optional): Liked/commented posts.

---

## 5. Search Page
**Purpose**: Find posts by keyword, filter by location/category.
**Layout**:
- **Search bar** (prominent, autocomplete suggestions).
- **Filter chips**:
  - **Location**: "Near me", "Anywhere".
  - **Category**: "All", "Beach", "City", "Food", etc.
  - **Time**: "Last 24h", "Week", "Month".
  - **Author type**: "Everyone", "Humans only", "Bots only".
- **Results view**:
  - **Grid/List toggle**.
  - Each result shows thumbnail, snippet of caption, author, likes count.
  - "Load more" button.
- **No‑results state**: "Try different keywords" + suggested hashtags.

---

## 6. Notifications Panel
**Purpose**: Real‑time alerts for likes, comments, follows.
**Layout**:
- **Dropdown** (from bell icon) showing latest 5 notifications.
- **Full page** (click "See all"):
  - Tabs: "All", "Unread".
  - Each notification row: avatar, text ("Yang liked your post"), timestamp, post thumbnail.
  - "Mark as read" button.

---

**Next**: Convert these wireframes into high‑fidelity mockups (Figma/Adobe XD) or proceed to API spec.
# Social Media Post Module – Node.js

A minimal backend service that simulates core post-management functionality for a social media platform. Built with **Node.js** and **Express**, using a **JSON file** as the data store and a **pure in-memory cache** (zero extra dependencies).

---

## Prerequisites

- Node.js v18+
- npm v8+

---

## Setup & Running

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd social-media-api

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env if you want to change PORT, cache TTL, page limits, etc.

# 4a. Start (production)
npm start

# 4b. Start with auto-reload (development)
npm run dev
```

Server will be available at `http://localhost:3000`.

---

## Environment Variables

| Variable            | Default                   | Description                                |
|---------------------|---------------------------|--------------------------------------------|
| `PORT`              | `3000`                    | HTTP port                                  |
| `NODE_ENV`          | `development`             | Environment label                          |
| `CACHE_TTL_SECONDS` | `60`                      | How long cache entries live (seconds)      |
| `CACHE_MAX_KEYS`    | `500`                     | Max keys stored in memory cache            |
| `DEFAULT_PAGE_LIMIT`| `10`                      | Default posts per feed page                |
| `MAX_PAGE_LIMIT`    | `50`                      | Maximum posts per feed page                |
| `DATA_FILE_PATH`    | `./src/data/posts.json`   | Path to the JSON data store                |

---

## API Reference

### Users (mocked static)

| Method | Endpoint       | Description            |
|--------|----------------|------------------------|
| GET    | `/api/users`   | List all mocked users  |

Mocked user IDs: `user_001` through `user_005`. Pass these in request bodies.

---

### Posts

| Method | Endpoint                       | Description                          |
|--------|--------------------------------|--------------------------------------|
| POST   | `/api/posts`                   | Create a new post                    |
| GET    | `/api/posts/feed`              | Get paginated feed (cursor-based)    |
| GET    | `/api/posts/:postId`           | Get a single post                    |
| POST   | `/api/posts/:postId/like`      | Toggle like / unlike                 |
| POST   | `/api/posts/:postId/comment`   | Add a comment                        |
| POST   | `/api/posts/:postId/share`     | Increment share counter              |
| GET    | `/api/posts/:postId/engagement`| Get engagement summary (cached)      |

---

### Example Requests

**Create a post**
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_001",
    "content": "Hello world!",
    "media": ["https://example.com/image.png"]
  }'
```

**Get feed (first page)**
```bash
curl http://localhost:3000/api/posts/feed?limit=5
```

**Get next page using cursor**
```bash
curl "http://localhost:3000/api/posts/feed?cursor=<nextCursor from previous response>&limit=5"
```

**Like / unlike a post**
```bash
curl -X POST http://localhost:3000/api/posts/<postId>/like \
  -H "Content-Type: application/json" \
  -d '{ "userId": "user_002" }'
```

**Add a comment**
```bash
curl -X POST http://localhost:3000/api/posts/<postId>/comment \
  -H "Content-Type: application/json" \
  -d '{ "userId": "user_003", "text": "Great post!" }'
```

**Share a post**
```bash
curl -X POST http://localhost:3000/api/posts/<postId>/share \
  -H "Content-Type: application/json" \
  -d '{ "userId": "user_004" }'
```

**Get engagement summary**
```bash
curl http://localhost:3000/api/posts/<postId>/engagement
```

---

## Project Structure

```
social-media-api/
├── src/
│   ├── index.js               # Entry point – starts Express server
│   ├── app.js                 # Express app setup, middleware, routes
│   ├── routes/
│   │   ├── postRoutes.js      # All /api/posts routes
│   │   └── userRoutes.js      # /api/users route
│   ├── controllers/
│   │   └── postController.js  # HTTP layer – parses req, sends res
│   ├── services/
│   │   └── postService.js     # All business logic and cache usage
│   ├── models/
│   │   ├── post.js            # Post and Comment factory functions
│   │   └── users.js           # Mocked static users
│   ├── cache/
│   │   └── memoryCache.js     # In-memory cache (Map + TTL)
│   ├── middleware/
│   │   └── errorHandler.js    # Centralised 404 and error handlers
│   ├── utils/
│   │   ├── config.js          # Reads .env with defaults
│   │   └── fileStore.js       # Atomic read/write to JSON file
│   └── data/
│       └── posts.json         # Persistent data store
├── .env                       # Local env config (not committed)
├── .env.example               # Template for .env
├── .gitignore
├── package.json
├── DESIGN.md                  # Architecture & design decisions
└── README.md
```

---

## Assumptions

1. Authentication is out of scope – `userId` is passed directly in request bodies using one of the 5 mocked IDs.
2. Media references are plain strings (URLs/identifiers), not actual file uploads.
3. Comment nesting is flat by design (the assignment marks it as optional).
4. The JSON file is the single source of truth; no external database is used.
5. The cache is process-local; restarting the server clears it (acceptable for this scope).

const { createPost, createComment } = require('../models/post');
const { isValidUser }               = require('../models/users');
const store                         = require('../utils/fileStore');
const cache                         = require('../cache/memoryCache');
const config                        = require('../utils/config');

// ─── Cache key helpers ────────────────────────────────────────────────────────
const FEED_PREFIX       = 'feed:';
const ENGAGEMENT_PREFIX = 'engagement:';

function feedCacheKey(cursor, limit) {
  return `${FEED_PREFIX}cursor=${cursor || 'start'}&limit=${limit}`;
}
function engagementCacheKey(postId) {
  return `${ENGAGEMENT_PREFIX}${postId}`;
}

// ─── Post Creation ────────────────────────────────────────────────────────────

async function createNewPost({ userId, content, media }) {
  if (!isValidUser(userId)) throw new Error(`Unknown userId: ${userId}`);
  if (!content || !content.trim()) throw new Error('content is required');

  const post = createPost({ userId, content: content.trim(), media });

  await store.atomicUpdate((posts) => {
    posts.push(post);
    return posts;
  });

  // New post invalidates all feed cache pages
  cache.delByPrefix(FEED_PREFIX);

  return post;
}

// ─── Single Post Retrieval ────────────────────────────────────────────────────

function getPostById(postId) {
  const posts = store.readAll();
  const post  = posts.find((p) => p.id === postId);
  if (!post) throw new Error(`Post not found: ${postId}`);
  return post;
}

// ─── Feed with Cursor-Based Pagination ───────────────────────────────────────
/**
 * Cursor strategy:
 *  - Posts are sorted by createdAt DESC (newest first), then by id ASC as
 *    a tiebreaker to guarantee a fully deterministic, stable order even when
 *    two posts share the same millisecond timestamp.
 *  - The cursor is the ISO timestamp + id of the LAST post returned, encoded
 *    as base64 so it's opaque to the client.
 *  - On the next page we seek forward past that cursor position.
 */

function encodeCursor(post) {
  return Buffer.from(JSON.stringify({ createdAt: post.createdAt, id: post.id })).toString('base64');
}

function decodeCursor(cursor) {
  try {
    return JSON.parse(Buffer.from(cursor, 'base64').toString('utf8'));
  } catch {
    throw new Error('Invalid cursor');
  }
}

function comparePosts(a, b) {
  // Primary: newest first
  if (a.createdAt > b.createdAt) return -1;
  if (a.createdAt < b.createdAt) return  1;
  // Tiebreaker: lexicographic id ascending (deterministic)
  return a.id < b.id ? -1 : 1;
}

function getFeed({ cursor, limit }) {
  const pageLimit = Math.min(limit || config.DEFAULT_PAGE_LIMIT, config.MAX_PAGE_LIMIT);
  const cacheKey  = feedCacheKey(cursor, pageLimit);

  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const all    = store.readAll();
  const sorted = [...all].sort(comparePosts);

  let startIndex = 0;
  if (cursor) {
    const { createdAt: cursorTs, id: cursorId } = decodeCursor(cursor);
    // Find the index immediately after the cursor post
    const cursorIndex = sorted.findIndex(
      (p) => p.createdAt === cursorTs && p.id === cursorId
    );
    if (cursorIndex === -1) throw new Error('Cursor not found – it may have expired');
    startIndex = cursorIndex + 1;
  }

  const page    = sorted.slice(startIndex, startIndex + pageLimit);
  const hasMore = startIndex + pageLimit < sorted.length;

  const result = {
    posts:      page,
    nextCursor: hasMore ? encodeCursor(page[page.length - 1]) : null,
    hasMore,
    total:      sorted.length,
  };

  cache.set(cacheKey, result);
  return result;
}

// ─── Engagement: Like / Unlike ────────────────────────────────────────────────

async function toggleLike({ postId, userId }) {
  if (!isValidUser(userId)) throw new Error(`Unknown userId: ${userId}`);

  let resultPost;
  await store.atomicUpdate((posts) => {
    const post = posts.find((p) => p.id === postId);
    if (!post) throw new Error(`Post not found: ${postId}`);

    const idx = post.likes.indexOf(userId);
    if (idx === -1) {
      post.likes.push(userId);
    } else {
      post.likes.splice(idx, 1);
    }
    resultPost = post;
    return posts;
  });

  // Invalidate engagement cache for this post and feed pages (like counts change)
  cache.del(engagementCacheKey(postId));
  cache.delByPrefix(FEED_PREFIX);

  return resultPost;
}

// ─── Engagement: Comment ──────────────────────────────────────────────────────

async function addComment({ postId, userId, text }) {
  if (!isValidUser(userId)) throw new Error(`Unknown userId: ${userId}`);
  if (!text || !text.trim()) throw new Error('Comment text is required');

  const comment = createComment({ userId, text: text.trim() });
  let resultPost;

  await store.atomicUpdate((posts) => {
    const post = posts.find((p) => p.id === postId);
    if (!post) throw new Error(`Post not found: ${postId}`);
    post.comments.push(comment);
    resultPost = post;
    return posts;
  });

  cache.del(engagementCacheKey(postId));
  cache.delByPrefix(FEED_PREFIX);

  return { comment, post: resultPost };
}

// ─── Engagement: Share ────────────────────────────────────────────────────────

async function sharePost({ postId, userId }) {
  if (!isValidUser(userId)) throw new Error(`Unknown userId: ${userId}`);

  let resultPost;
  await store.atomicUpdate((posts) => {
    const post = posts.find((p) => p.id === postId);
    if (!post) throw new Error(`Post not found: ${postId}`);
    post.shareCount += 1;
    resultPost = post;
    return posts;
  });

  cache.del(engagementCacheKey(postId));
  cache.delByPrefix(FEED_PREFIX);

  return resultPost;
}

// ─── Engagement Summary (cached) ──────────────────────────────────────────────

function getEngagement(postId) {
  const cacheKey = engagementCacheKey(postId);
  const cached   = cache.get(cacheKey);
  if (cached) return cached;

  const post = getPostById(postId);
  const engagement = {
    postId,
    likeCount:    post.likes.length,
    commentCount: post.comments.length,
    shareCount:   post.shareCount,
    likedBy:      post.likes,
    comments:     post.comments,
  };

  cache.set(cacheKey, engagement);
  return engagement;
}

module.exports = {
  createNewPost,
  getPostById,
  getFeed,
  toggleLike,
  addComment,
  sharePost,
  getEngagement,
};

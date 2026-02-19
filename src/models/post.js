const { v4: uuidv4 } = require('uuid');

/**
 * Post shape:
 * {
 *   id          : string   – unique post ID
 *   userId      : string   – author (mocked static ID)
 *   content     : string   – text body
 *   media       : string[] – optional media URLs/references
 *   createdAt   : string   – ISO timestamp (used for cursor pagination)
 *   likes       : string[] – array of userIds who liked the post
 *   comments    : Comment[]
 *   shareCount  : number
 * }
 *
 * Comment shape:
 * {
 *   id        : string
 *   userId    : string
 *   text      : string
 *   createdAt : string
 * }
 */

function createPost({ userId, content, media = [] }) {
  return {
    id:         uuidv4(),
    userId,
    content,
    media,
    createdAt:  new Date().toISOString(),
    likes:      [],
    comments:   [],
    shareCount: 0,
  };
}

function createComment({ userId, text }) {
  return {
    id:        uuidv4(),
    userId,
    text,
    createdAt: new Date().toISOString(),
  };
}

module.exports = { createPost, createComment };

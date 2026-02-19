const postService = require('../services/postService');

// ─── Posts ────────────────────────────────────────────────────────────────────

async function createPost(req, res) {
  try {
    const { userId, content, media } = req.body;
    const post = await postService.createNewPost({ userId, content, media });
    res.status(201).json({ success: true, data: post });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
}

function getPost(req, res) {
  try {
    const post = postService.getPostById(req.params.postId);
    res.json({ success: true, data: post });
  } catch (err) {
    res.status(404).json({ success: false, error: err.message });
  }
}

// ─── Feed ─────────────────────────────────────────────────────────────────────

function getFeed(req, res) {
  try {
    const { cursor, limit } = req.query;
    const result = postService.getFeed({
      cursor: cursor || null,
      limit:  parseInt(limit, 10) || undefined,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
}

// ─── Engagement ───────────────────────────────────────────────────────────────

async function likePost(req, res) {
  try {
    const { userId } = req.body;
    const post = await postService.toggleLike({ postId: req.params.postId, userId });
    res.json({ success: true, data: { likeCount: post.likes.length, likedBy: post.likes } });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
}

async function commentPost(req, res) {
  try {
    const { userId, text } = req.body;
    const { comment } = await postService.addComment({ postId: req.params.postId, userId, text });
    res.status(201).json({ success: true, data: comment });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
}

async function sharePost(req, res) {
  try {
    const { userId } = req.body;
    const post = await postService.sharePost({ postId: req.params.postId, userId });
    res.json({ success: true, data: { shareCount: post.shareCount } });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
}

function getEngagement(req, res) {
  try {
    const engagement = postService.getEngagement(req.params.postId);
    res.json({ success: true, data: engagement });
  } catch (err) {
    res.status(404).json({ success: false, error: err.message });
  }
}

module.exports = { createPost, getPost, getFeed, likePost, commentPost, sharePost, getEngagement };

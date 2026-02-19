const express = require('express');
const ctrl    = require('../controllers/postController');

const router = express.Router();

// Post CRUD
router.post  ('/',           ctrl.createPost);
router.get   ('/feed',       ctrl.getFeed);
router.get   ('/:postId',    ctrl.getPost);

// Engagement
router.post  ('/:postId/like',       ctrl.likePost);
router.post  ('/:postId/comment',    ctrl.commentPost);
router.post  ('/:postId/share',      ctrl.sharePost);
router.get   ('/:postId/engagement', ctrl.getEngagement);

module.exports = router;
